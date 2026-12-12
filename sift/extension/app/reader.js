import { icon } from './icons.js';
import { Library } from './library.js';
import { buildQuery, searchURL, windowedLikes } from './search.js';
import { advanced, help, searchDetails } from './forms.js';
import { library, shell } from './templates.js';
export { launcher } from './templates.js';

export class Reader {
  constructor(dialog, settings, updateButton) {
    this.dialog = dialog;
    this.host = dialog.getRootNode().host;
    this.settings = settings;
    this.updateButton = updateButton;
    this.$ = selector => dialog.querySelector(selector);
    this.all = selector => dialog.querySelectorAll(selector);
    this.mode = 'top';
    this.windowKey = 'all';
    this.library = new Library(() => this.updateLibrary());
    dialog.addEventListener('click', e => this.click(e));
    dialog.addEventListener('input', e => this.input(e.target));
    dialog.addEventListener('submit', e => this.submit(e));
    dialog.addEventListener('keydown', e => this.keydown(e));
    dialog.addEventListener('close', () => { this.popup?.close(); });
    // The popup is a control surface over X, not a page — clicks on X should close
    // inner dialogs, never anything else. Events from the shadow root retarget.
    document.addEventListener('pointerdown', event => {
      if (this.host.contains(event.target)) return;
      if (this.popup?.open) this.popup.close();
    }, true);
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !this.dialog.open) return;
      if (event.composedPath().some(node => node === this.dialog)) return;
      this.dialog.close();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      if (this.popup?.open) return this.popup.close();
      this.dialog.close();
    });
  }

  // Re-render the popup for the current X page. Search/Home get a free-text
  // query; profile pages get an account-anchored body with no query box.
  build(scope) {
    const account = scope?.kind === 'profile' ? scope.handle : null;
    this.scope = scope;
    this.account = account;
    this.dialog.innerHTML = shell(account);
    this.popup = this.$('.popup');
    this.form = this.$('[data-go="search"]');
    this.formQuery = this.account ? null : this.form.elements.q;
    this.mode = 'top';
    this.windowKey = 'all';
    this.applyPills();
    this.applyTheme();
    this.updateLibrary();
    this.preview();
  }

  currentQueryOrFallback() {
    return this.account ? `from:${this.account}` : (this.formQuery?.value ?? '');
  }

  preview() {
    const query = windowedLikes(this.currentQueryOrFallback(), this.windowKey, this.$('[name=minLikes]').value);
    const output = this.$('.preview');
    output.textContent = query || (this.account
      ? 'Add a window or a minimum likes floor.'
      : 'Add search terms, a window or a minimum likes floor.');
    output.classList.toggle('danger', !query);
    this.currentQuery = query;
    return query;
  }

  applyPills() {
    this.all('[data-window]').forEach(b => b.setAttribute('aria-pressed', b.dataset.window === this.windowKey ? 'true' : 'false'));
  }

  input(el) {
    const { name, checked } = el;
    if (this.popup?.open) {
      if (name === 'hideButton') {
        this.settings.hideButton = checked;
        this.updateButton();
        this.persist();
      } else if (el.form?.dataset.go === 'advanced') this.previewAdvanced(el.form);
      return;
    }
    if (name === 'mode') { this.mode = el.value; return; }
    if (name === 'q' || name === 'minLikes') return this.preview();
  }

  applyTheme() {
    const dark = this.settings.dark ?? matchMedia('(prefers-color-scheme: dark)').matches;
    this.dialog.classList.toggle('dark', dark);
    this.$('[data-action="theme"]').innerHTML = icon(dark ? 'sun' : 'moon', 19);
  }

  persist() {
    chrome.storage.local.set({ settings: { hideButton: this.settings.hideButton ?? false, dark: this.settings.dark ?? null } }).catch(() => this.notify('Could not save preferences.'));
  }

  async copyQuery() {
    const query = this.currentQuery;
    if (!query) return;
    try {
      await navigator.clipboard.writeText(query);
    } catch {
      const area = document.createElement('textarea');
      area.value = query;
      area.style.cssText = 'position:fixed;left:-9999px;top:-9999px;';
      document.body.append(area);
      area.select();
      try { document.execCommand('copy'); } catch { this.notify('Could not copy the query.'); }
      area.remove();
    }
    this.notify('Copied to clipboard');
  }

  notify(message, undo) {
    const toast = this.$('.toast');
    if (!toast) return;
    toast.innerHTML = '';
    toast.append(document.createTextNode(message));
    toast.hidden = false;
    clearTimeout(this.alarm);
    this.alarm = setTimeout(() => { toast.hidden = true; }, 3000);
    if (undo) {
      const button = document.createElement('button');
      button.textContent = 'Undo';
      button.className = 'undo';
      button.addEventListener('click', () => { toast.hidden = true; undo(); });
      toast.append(button);
    }
  }

  updateLibrary() {
    const searches = [...this.library.searches.values()].sort((a, b) => b.savedAt - a.savedAt);
    const slot = this.$('.searches');
    if (!slot) return;
    slot.innerHTML = library(searches);
  }

  openAdvanced(query = this.currentQuery ?? '') {
    this.open(advanced(query, this.mode));
    const form = this.popup.querySelector('form');
    this.previewAdvanced(form);
  }

  previewAdvanced(form) {
    const output = form.querySelector('output');
    let query = '';
    try {
      query = buildQuery(Object.fromEntries(new FormData(form)));
      if (query.length > 500) throw new Error('Shorten the query to 500 characters.');
      output.textContent = query || 'Add search terms or a constraint.';
      output.classList.remove('danger');
    } catch (error) {
      output.textContent = error.message;
      output.classList.add('danger');
      query = '';
    }
    form.querySelector('.primary').disabled = !query;
    return query;
  }

  open(markup) {
    this.popup.innerHTML = markup;
    if (!this.popup.open) this.popup.show();
    this.popup.scrollTop = 0;
    this.popup.querySelector('form input')?.focus();
  }

  submit(event) {
    event.preventDefault();
    const form = event.target;
    const { go, id } = form.dataset;
    if (go === 'save-search') return this.saveSearch(id, form.elements.label);
    if (go === 'advanced') {
      const query = this.previewAdvanced(form);
      if (query) this.run({ query, mode: form.elements.mode.value });
      return;
    }
    // Main search form
    const query = this.preview();
    if (!query) {
      this.notify('Add a window or a minimum likes floor.');
      (this.formQuery ?? this.$('.account-box .submit'))?.focus();
      return;
    }
    this.run({ query, mode: this.form.elements.mode.value });
  }

  run(search) {
    this.popup?.close();
    location.assign(searchURL(search.query, search.mode).toString());
  }

  openSave(id) {
    const snapshot = id ? this.library.searches.get(id) : {
      name: this.currentQuery.slice(0, 60) || 'My search',
      query: this.currentQuery,
      mode: this.form.elements.mode.value
    };
    if (!snapshot.query) { this.notify('Add a query before saving.'); return; }
    this.draft = snapshot;
    this.open(searchDetails(snapshot, Boolean(id)));
    this.popup.querySelector('input')?.select();
  }

  async saveSearch(id, input) {
    const name = input.value.trim();
    if (!name) return input.focus();
    try {
      await this.library.saveSearch({ ...this.draft, id: id || crypto.randomUUID(), name, savedAt: Date.now() });
      this.popup.close();
      this.notify(id ? 'Search updated' : 'Search saved');
    } catch { this.popup.close(); this.notify('Could not save this search.'); }
  }

  async deleteSearch(id) {
    const search = this.library.searches.get(id);
    if (!search) return;
    this.popup.close();
    try {
      await this.library.removeSearch(id);
      this.notify('Search deleted', () => this.library.saveSearch(search).catch(() => this.notify('Could not restore search.')));
    } catch { this.notify('Could not remove this search.'); }
  }

  focus() { (this.formQuery ?? this.$('.account-box .submit'))?.focus(); }

  keydown(event) {
    if (event.key === '/' && !event.target.closest('input, select, textarea')) {
      event.preventDefault();
      (this.formQuery ?? this.$('.account-box .submit'))?.focus();
    }
  }

  click(event) {
    const button = event.target.closest('button');
    if (!button) {
      for (const modal of [this.popup]) {
        if (!modal?.open) continue;
        if (event.target === modal) { modal.close(); return; }
        if (modal.contains(event.target)) continue;
        modal.close();
      }
      return;
    }
    // Clicks outside the inner popup while it is open only dismiss that popup.
    if (this.popup?.open && !this.popup.contains(button)) { this.popup.close(); return; }
    const d = button.dataset;
    if (d.run) return this.run(this.library.searches.get(d.run));
    if (d.edit) return this.openSave(d.edit);
    if (d.window) {
      this.windowKey = d.window;
      this.applyPills();
      return this.preview();
    }
    switch (d.action) {
      case 'close': this.dialog.close(); break;
      case 'dismiss': this.popup?.close(); break;
      case 'theme':
        this.settings.dark = !this.dialog.classList.contains('dark');
        this.applyTheme();
        this.persist();
        break;
      case 'advanced': this.openAdvanced(); break;
      case 'clear-advanced': this.openAdvanced(''); break;
      case 'info': this.open(help(this.settings)); break;
      case 'save-search': this.openSave(); break;
      case 'copy-query': this.copyQuery(); break;
      case 'delete-search': this.deleteSearch(button.form.dataset.id); break;
    }
  }
}
