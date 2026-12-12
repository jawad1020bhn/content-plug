import { defaults, isHandle, rank, sorts } from './core.js';
import { icon } from './icons.js';
import { Library } from './library.js';
import { buildQuery, languageName, quickOptions, quickViews, searchURL } from './search.js';
import { advanced, chips, controls, filterTags, help, profileDialog, searchDetails } from './forms.js';
import { authorCard, empty, heading, library, loadingLabel, postActions, postCard, postUrl, shell, summaryStrip } from './templates.js';
export { launcher } from './templates.js';

const PAGE = 30;
const onSearch = (feed, search) => feed.kind === 'search' && !feed.restricted && feed.query === search.query && feed.mode === search.mode;

export class Reader {
  constructor(dialog, settings, loadMore, updateButton, presetId) {
    this.dialog = dialog;
    this.host = dialog.getRootNode().host;
    this.settings = settings;
    this.loadMore = loadMore;
    this.updateButton = updateButton;
    this.$ = selector => dialog.querySelector(selector);
    this.all = selector => dialog.querySelectorAll(selector);
    dialog.innerHTML = shell();
    this.popup = this.$('.popup');
    this.sheet = this.$('.sheet');
    this.menu = this.$('.menu');
    this.panel = this.$('.filter-panel');
    this.rail = this.$('.rail');
    this.viewport = this.$('.viewport');
    this.form = this.$('[data-go="search"]');
    this.applyTheme();
    this.setBusy(0);
    this.library = new Library(() => this.updateLibrary());
    this.library.ready.then(() => {
      const preset = this.library.searches.get(presetId);
      if (preset && onSearch(this.feed, preset)) this.showTab('search', preset);
    }).catch(() => this.notify('Could not load local saves.'));

    dialog.addEventListener('click', e => this.click(e));
    dialog.addEventListener('input', e => this.input(e.target));
    dialog.addEventListener('submit', e => this.submit(e));
    dialog.addEventListener('keydown', e => this.keydown(e));
    dialog.addEventListener('close', () => {
      this.menu.close();
      this.popup.close();
      this.sheet.close();
    });
    // The reader is an add-on on the original X page, never a page of its own,
    // so dismiss its modal-ish layers when the user clicks outside the panel.
    // Events from inside the shadow root retarget to the host at the document level.
    document.addEventListener('pointerdown', event => {
      if (!this.host.contains(event.target)) {
        if (this.menu.open) this.menu.close();
        if (this.popup.open) this.popup.close();
        if (this.sheet.open) this.sheet.close();
      }
    }, true);
    // Escape on the X page itself should close the add-on (its own keydown
    // chain only runs while focus is inside the panel).
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !this.dialog.open) return;
      if (event.composedPath().some(node => node === this.dialog)) return;
      this.dialog.close();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      if (this.menu.open) return this.menu.close();
      if (this.popup.open) return this.popup.close();
      if (this.sheet.open) return this.sheet.close();
      this.dialog.close();
    });
    this.sheet.addEventListener('close', () => this.restorePanels());
  }

  update(feed) {
    const changed = feed.key !== this.feed?.key;
    this.feed = feed;
    if (changed) {
      this.form.elements.q.value = feed.query || '';
      this.form.elements.mode.value = feed.mode || 'top';
      this.sourceOptions = null;
      return this.showTab(feed.kind);
    }
    if (this.tab === 'saved') return;
    this.$('.source').innerHTML = heading(feed, this.tab);
    this.renderPosts();
  }

  showTab(tab, options) {
    if (this.step && tab !== this.tab) this.loadMore();
    if (this.tab && this.tab !== 'saved' && tab === 'saved') this.sourceOptions = { by: this.by, filters: this.filters };
    options ??= (tab !== 'saved' && this.sourceOptions) || this.settings[tab] || {};
    this.tab = tab;
    this.limit = PAGE;
    this.view = 'posts';
    this.quick = null;
    this.filters = { ...defaults(tab), ...options.filters };
    this.by = options.by || 'views';
    this.$('.toast').hidden = true;
    this.$('.source').innerHTML = heading(this.feed, tab);
    this.$('.quick').hidden = !['search', 'home'].includes(tab);
    this.$('[data-action="more"]').hidden = ['other', 'saved'].includes(tab);
    this.$('[data-action="save-search"]').hidden = tab !== 'search' || !this.feed.query;
    this.$('[data-action="profile"]').hidden = tab !== 'profile';
    this.$('[data-view="authors"]').hidden = ['profile', 'other'].includes(tab);
    this.$('.tools').hidden = tab === 'other';
    this.$('.workspace').classList.toggle('start-page', tab === 'other');
    this.all('[data-page]').forEach(b => b.setAttribute('aria-current', b.dataset.page === tab ? 'page' : 'false'));
    this.renderControls();
    this.renderPosts();
    this.viewport.scrollTop = 0;
  }

  updateLibrary() {
    const { posts, searches } = this.library;
    this.$('.saved-count').textContent = posts.size || '';
    this.$('.searches').innerHTML = library([...searches.values()].sort((a, b) => b.savedAt - a.savedAt));
    if (this.tab === 'saved') return this.renderPosts();
    if (this.tab === 'search') this.markSearch();
    this.all('[data-save]').forEach(button => {
      const saved = posts.has(button.dataset.save);
      button.setAttribute('aria-pressed', saved);
      button.title = saved ? 'Remove from Saved' : 'Save in Sift';
      button.setAttribute('aria-label', button.title);
    });
  }

  markSearch() {
    // Chrome storage may return object keys in a different order.
    const saved = [...this.library.searches.values()].find(s => onSearch(this.feed, s) && s.by === this.by &&
      Object.entries(this.filters).every(([key, value]) => JSON.stringify(s.filters[key]) === JSON.stringify(value)));
    const button = this.$('[data-action="save-search"]');
    button.dataset.id = saved?.id || '';
    button.innerHTML = `${icon('star', 16)}${saved ? 'Saved search' : 'Save search'}`;
    this.all('[data-run]').forEach(b => b.setAttribute('aria-current', b.dataset.run === saved?.id));
  }

  renderControls() {
    const open = [...this.panel.querySelectorAll('[data-section][open]')].map(el => el.dataset.section);
    this.panel.innerHTML = controls(this.filters, this.tab);
    const select = this.panel.querySelector('[name=language]');
    this.languageCodes = new Set([...select.options].map(o => o.value));
    for (const name of open) this.panel.querySelector(`[data-section="${name}"]`).open = true;
  }

  renderPosts() {
    const saved = this.tab === 'saved';
    const posts = saved ? [...this.library.posts.values()].sort((a, b) => b.savedAt - a.savedAt) : this.feed.posts;
    // New languages can arrive as X loads posts, without an input-losing redraw.
    for (const { language } of posts) {
      if (!language || this.languageCodes.has(language)) continue;
      this.languageCodes.add(language);
      this.panel.querySelector('[name=language]').add(new Option(languageName(language), language));
    }
    const now = Date.now();
    const { results, authors, audience, unknown, missingFollowers } = rank(posts, this.filters, this.by, now);
    const people = this.view === 'authors';
    const count = people ? authors.length : results.length;
    const tags = filterTags(this.filters);
    this.$('.summary').innerHTML = summaryStrip(results, authors, this.tab);
    this.$('.summary').hidden = !this.$('.summary').innerHTML;
    this.$('.applied').innerHTML = chips(tags);
    this.$('.filter-trigger b').textContent = tags.length || '';
    this.$('.apply-bar button').textContent = `Show ${count} ${people ? 'authors' : 'posts'}`;
    this.all('[data-count]').forEach(el => { el.textContent = audience[el.dataset.count]; });
    this.all('[data-quick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.quick === this.quick?.key));
    this.all('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === this.view));
    this.$('.post-count').textContent = results.length;
    this.$('.author-count').textContent = authors.length;
    this.$('[name="sort"]').value = this.by;
    this.$('.layouts').hidden = people;
    this.all('[data-layout]').forEach(b => b.setAttribute('aria-pressed', b.dataset.layout === (this.settings.layout || 'list')));
    if (this.tab === 'search') this.markSearch();
    const notes = [];
    if (this.tab === 'search' && this.feed.restricted) notes.push('X is restricting this search. Submit the search bar again to use Top or Latest without X’s extra filters.');
    if (unknown) notes.push(`${unknown} hidden: unknown follow status.`);
    if (missingFollowers) notes.push(`${missingFollowers} hidden: unknown follower count.`);
    if (people) notes.push('Authors ranked by their best matching post.');
    if (sorts[this.by][2]) notes.push(sorts[this.by][2]);
    this.$('.notice').textContent = notes.join(' ');

    const list = this.$('.results');
    list.className = `results ${people ? 'authors' : (this.settings.layout || 'list')}`;
    const cards = people
      ? authors.slice(0, this.limit).map(a => authorCard(a, this.by, now))
      : results.slice(0, this.limit).map(p => postCard(p, this.by, this.library.posts.has(p.id), now, this.filters.include));
    const markup = count ? cards.join('') : empty(this.tab, posts.length, this.feed.diagnostic);
    // Ignore unrelated X mutations without losing keyboard focus or reloading thumbnails.
    if (this.lastMarkup !== markup) {
      this.lastMarkup = markup;
      const focused = this.dialog.getRootNode().activeElement?.closest('[data-post]')?.dataset.post;
      list.innerHTML = markup;
      if (focused) list.querySelector(`[data-post="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
    }
    this.$('footer').innerHTML = count > this.limit
      ? `<button class="btn" data-action="next">Show ${Math.min(PAGE, count - this.limit)} more ${this.view}</button>`
      : saved || this.tab === 'other' ? '' : count > 3
        ? `<button class="btn" data-action="scan-next">${loadingLabel(this.step)}</button><button class="btn" data-action="top">${icon('arrow-up', 16)}Back to top</button>`
        : '<span>Only posts loaded on X are ranked.</span><button class="link" data-action="info">How it works</button>';
    // A filter chip or Reset may have just removed the focused button.
    if (this.dialog.open && !this.dialog.matches(':focus-within')) this.focus();
  }

  input(el) {
    const { name, value, type, checked } = el;
    if (this.popup.open) {
      if (name === 'hideButton') {
        this.settings.hideButton = checked;
        this.updateButton();
        this.persist();
      } else if (el.form?.dataset.go === 'advanced') this.preview(el.form);
      return;
    }
    if (name === 'sort') return this.sort(value);
    if (!Object.hasOwn(this.filters, name)) return;
    if (type === 'checkbox') this.filters[name] = checked;
    else if (type === 'number' || name === 'days') this.filters[name] = Math.max(0, Number(value));
    else this.filters[name] = value;
    this.apply(false);
  }

  apply(rebuild = true, keepQuick = false) {
    if (!keepQuick) this.quick = null;
    this.limit = PAGE;
    if (rebuild) this.renderControls();
    this.renderPosts();
    // Only an explicit saved search persists the local query and focused account.
    this.settings[this.tab] = { by: this.by, filters: { ...this.filters, include: '', author: '' } };
    this.persist();
    this.viewport.scrollTop = 0;
  }

  persist() {
    chrome.storage.local.set({ settings: this.settings }).catch(() => this.notify('Could not save preferences.'));
  }

  sort(key) {
    this.by = key;
    this.apply(false);
  }

  shortcut(key) {
    if (this.tab !== this.feed.kind) this.showTab(this.feed.kind);
    if (key === 'advanced') return this.openAdvanced();
    this.view = 'posts';
    if (key === 'outside') {
      this.filters.audience = 'outside';
      return this.apply();
    }
    const previous = this.quick?.previous || { filters: this.filters, by: this.by };
    this.quick = this.quick?.key === key ? null : { key, previous };
    const options = this.quick ? quickOptions(quickViews[key], this.tab, previous.filters) : previous;
    this.filters = options.filters;
    this.by = options.by;
    this.apply(true, true);
  }

  post(id) {
    return this.tab === 'saved' ? this.library.posts.get(id) : this.feed.posts.find(p => p.id === id);
  }

  click(event) {
    const button = event.target.closest('button');
    if (!button) {
      if (event.target.closest('a')) this.menu.close();
      for (const modal of [this.menu, this.popup, this.sheet]) {
        if (!modal.open) continue;
        if (event.target === modal) { modal.close(); return; }
        if (modal.contains(event.target)) continue;
        modal.close();
      }
      return;
    }
    if (this.sheet.open && !this.sheet.contains(event.target)) this.sheet.close();
    if (this.popup.open && !this.popup.contains(event.target)) { this.popup.close(); return; }
    if (this.menu.open && !this.menu.contains(event.target)) this.menu.close();
    if (this.sheet.open && this.rail.contains(button)) this.sheet.close();
    if (this.menu.contains(button)) this.menu.close();
    const d = button.dataset;
    if (d.page) {
      if (d.page === 'saved' || d.page === this.feed.kind) {
        if (d.page !== this.tab) this.showTab(d.page);
        else this.viewport.scrollTop = 0;
      } else if (d.page === 'home') location.assign('https://x.com/home#sift');
      else if (d.page === 'profile') this.open(profileDialog());
      else this.form.elements.q.focus();
      return;
    }
    if (d.quick) return this.shortcut(d.quick);
    if (d.run) return this.run(this.library.searches.get(d.run));
    if (d.edit) return this.openSave(d.edit);
    if (d.sort) return this.sort(d.sort);
    if (d.view) {
      this.view = d.view;
      this.viewport.scrollTop = 0;
      this.limit = PAGE;
      return this.renderPosts();
    }
    if (d.layout) {
      this.settings.layout = d.layout;
      this.persist();
      return this.renderPosts();
    }
    if (d.clear) {
      if (d.clear.startsWith('@')) this.filters.muted = this.filters.muted.filter(h => h !== d.clear.slice(1));
      else this.filters[d.clear] = defaults('search')[d.clear];
      return this.apply();
    }
    if (d.save) return this.savePost(d.save);
    if (d.menu) return this.openActions(button, this.post(d.menu));
    if (d.copy) return this.copy(this.post(d.copy));
    if (d.only) {
      this.filters.author = d.only;
      this.filters.unique = false;
      this.view = 'posts';
      return this.apply();
    }
    if (d.mute) {
      const handle = d.mute.toLowerCase();
      this.filters.muted = [...this.filters.muted, handle];
      this.apply();
      return this.notify(`Hiding @${handle} in this view`, () => {
        this.filters.muted = this.filters.muted.filter(h => h !== handle);
        this.apply();
      });
    }
    switch (d.action) {
      case 'close': this.dialog.close(); break;
      case 'reload': location.reload(); break;
      case 'dismiss': this.popup.close(); break;
      case 'close-sheet': this.sheet.close(); break;
      case 'profile': this.open(profileDialog()); break;
      case 'info': this.open(help(this.settings)); break;
      case 'advanced': this.openAdvanced(); break;
      case 'clear-advanced': this.openAdvanced(''); break;
      case 'save-search': this.openSave(d.id); break;
      case 'delete-search': this.deleteSearch(button.form.dataset.id); break;
      case 'next': this.limit += PAGE; this.renderPosts(); break;
      case 'more': case 'scan-next': this.loadMore(); break;
      case 'top': this.viewport.scrollTop = 0; this.focus(); break;
      case 'navigation': this.drawer('navigation'); break;
      case 'filters': this.drawer('filters'); break;
      case 'reset': case 'clear-all':
        this.filters = defaults(d.action === 'reset' ? this.tab : 'search');
        this.apply();
        break;
      case 'theme':
        this.settings.dark = !this.dialog.classList.contains('dark');
        this.applyTheme();
        this.persist();
        break;
      case 'undo': this.$('.toast').hidden = true; this.undo?.(); break;
    }
  }

  applyTheme() {
    const dark = this.settings.dark ?? matchMedia('(prefers-color-scheme: dark)').matches;
    this.dialog.classList.toggle('dark', dark);
    this.$('[data-action="theme"]').innerHTML = icon(dark ? 'sun' : 'moon', 19);
  }

  drawer(name) {
    const filters = name === 'filters';
    const panel = filters ? this.panel : this.rail;
    if (this.sheet.open && this.sheet.contains(panel)) return;
    if (this.sheet.open) this.sheet.close();
    this.sheet.dataset.name = name;
    this.sheet.setAttribute('aria-label', filters ? 'Filters' : 'Navigation');
    this.sheet.append(panel);
    this.sheet.show();
  }

  restorePanels() {
    if (this.sheet.open) return;
    if (this.sheet.contains(this.panel)) this.$('.filter-slot').append(this.panel);
    if (this.sheet.contains(this.rail)) this.$('.nav-slot').append(this.rail);
  }

  openActions(button, post) {
    if (!post) return;
    const anchor = button.getBoundingClientRect();
    const panel = this.dialog.getBoundingClientRect();
    this.menu.innerHTML = postActions(post, this.tab !== 'profile');
    this.menu.show();
    const { width, height } = this.menu.getBoundingClientRect();
    this.menu.style.left = `${Math.max(8, anchor.right - panel.left - width)}px`;
    const below = anchor.bottom - panel.top + 4;
    const fits = below + height < panel.height - 10;
    this.menu.style.top = `${fits ? below : Math.max(8, anchor.top - panel.top - height - 4)}px`;
  }

  open(markup) {
    this.popup.innerHTML = markup;
    if (!this.popup.open) this.popup.show();
    this.popup.scrollTop = 0;
    this.popup.querySelector('form input')?.focus();
  }

  openAdvanced(query = this.form.elements.q.value) {
    this.open(advanced(query, this.form.elements.mode.value));
    this.preview(this.popup.querySelector('form'));
  }

  preview(form) {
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

  submit(event) {
    event.preventDefault();
    const form = event.target;
    const { go, id } = form.dataset;
    if (go === 'save-search') return this.saveSearch(id, form.elements.label);
    if (go === 'profile') {
      const input = form.elements.handle;
      const handle = input.value.trim().replace(/^@/, '');
      if (!isHandle(handle)) {
        input.setCustomValidity('Enter a valid X account name.');
        input.reportValidity();
        input.addEventListener('input', () => input.setCustomValidity(''), { once: true });
        return;
      }
      location.assign(`https://x.com/${handle}#sift`);
      return;
    }
    const query = go === 'advanced' ? this.preview(form) : form.elements.q.value.trim();
    if (query) this.run({ query, mode: form.elements.mode.value });
  }

  run(search) {
    this.popup.close();
    if (onSearch(this.feed, search)) {
      this.form.elements.q.value = search.query;
      this.form.elements.mode.value = search.mode;
      this.showTab('search', search.id ? search : undefined);
    } else location.assign(searchURL(search.query, search.mode, search.id));
  }

  openSave(id) {
    const snapshot = id ? this.library.searches.get(id) : {
      name: this.feed.query.slice(0, 60), query: this.feed.query, mode: this.feed.mode,
      by: this.by, filters: { ...this.filters }
    };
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
    this.popup.close();
    try {
      await this.library.removeSearch(id);
      this.notify('Search deleted', () => this.library.saveSearch(search).catch(() => this.notify('Could not restore search.')));
    } catch { this.notify('Could not remove this search.'); }
  }

  async savePost(id) {
    try {
      if (this.library.posts.has(id)) {
        const post = this.library.posts.get(id);
        await this.library.removePost(id);
        this.notify('Removed from Saved', () => this.library.savePost(post).catch(() => this.notify('Could not restore post.')));
      } else {
        const post = this.post(id);
        if (!post) return;
        await this.library.savePost(post);
        this.notify('Saved to this browser');
      }
    } catch { this.notify('Could not update Saved. Check Chrome’s storage space.'); }
  }

  async copy(post) {
    if (!post) return;
    try {
      await navigator.clipboard.writeText(postUrl(post));
      this.notify('Post link copied');
    } catch { this.notify('Clipboard unavailable. Right-click the post to copy its link.'); }
  }

  setBusy(step) {
    this.step = step;
    this.all('[data-action="more"], [data-action="scan-next"]').forEach(button => {
      button.setAttribute('aria-busy', Boolean(step));
      button.innerHTML = loadingLabel(step);
    });
  }

  keydown(event) {
    event.stopPropagation();
    if (this.popup.open || this.sheet.open || this.menu.open || event.metaKey || event.altKey || event.ctrlKey) return;
    if (event.target.matches('input, select, textarea')) return;
    const key = event.key.toLowerCase();
    const focused = event.target.closest('article');
    if (key === '/') this.form.elements.q.select();
    else if (key === '?') this.open(help(this.settings));
    else if (key === 's' && focused?.dataset.post) this.savePost(focused.dataset.post);
    else if (key === 'j' || key === 'k') {
      const next = focused ? focused[key === 'j' ? 'nextElementSibling' : 'previousElementSibling'] : this.$('article');
      if (next) {
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: 'nearest' });
      }
    } else return;
    event.preventDefault();
  }

  focus() { this.viewport.focus({ preventScroll: true }); }

  notify(message, undo) {
    const toast = this.$('.toast');
    toast.textContent = message;
    this.undo = undo;
    if (undo) toast.insertAdjacentHTML('beforeend', '<button data-action="undo">Undo</button>');
    toast.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { toast.hidden = true; }, undo ? 5000 : 2600);
  }
}
