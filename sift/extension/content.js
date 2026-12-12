(() => {
  // Register at document_start; X can finish its first request before DOM ready.
  const early = [];
  let receive = detail => { if (early.length < 8) early.push(detail); };
  window.addEventListener('sift:metrics', event => {
    if (typeof event.detail === 'string' && event.detail.length <= 256000) receive(event.detail);
  });
  const entry = location.hash.match(/^#sift(?:\/([a-f0-9-]{36}))?$/i);
  let openOnReady = Boolean(entry);
  let toggle = () => { openOnReady = !openOnReady; };
  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (sender.id === chrome.runtime.id && message.type === 'sift:toggle') {
      toggle();
      respond(true);
    }
  });

  const asset = name => chrome.runtime.getURL(`app/${name}`);
  const domReady = document.readyState !== 'loading' ? Promise.resolve()
    : new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  Promise.all([
    import(asset('core.js')), import(asset('timeline.js')), import(asset('reader.js')),
    chrome.storage.local.get('settings'), fetch(asset('style.css')).then(r => r.text()), domReady
  ]).then(start).catch(error => console.warn('Sift could not start. Reload X.', error));

  function start([{ route }, { readPost, profileInfo, acceptMetrics }, { Reader, launcher }, { settings = {} }, css]) {
    const host = document.createElement('div');
    host.id = 'sift-for-x';
    const shadow = host.attachShadow({ mode: 'closed' });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    shadow.adoptedStyleSheets = [sheet];
    const button = document.createElement('div');
    button.className = 'launcher';
    button.innerHTML = launcher;
    button.hidden = true;
    const shortcuts = button.querySelector('.launch-options');
    const expand = button.querySelector('.launch-more');
    const launchCount = button.querySelector('.launch-count');
    function showShortcuts(show) {
      shortcuts.hidden = !show;
      expand.setAttribute('aria-expanded', show);
    }
    const dialog = document.createElement('dialog');
    dialog.className = 'reader';
    dialog.setAttribute('aria-label', 'Sift for X');
    dialog.dir = 'ltr';
    dialog.lang = 'en';
    shadow.append(button, dialog);
    document.documentElement.append(host);
    document.fonts.add(new FontFace('SiftGeist', `url(${asset('Geist.woff2')})`, { weight: '100 900' }));

    // X virtualizes its feed: keep data, not DOM nodes, when posts scroll away.
    // Never move/hide React's cells or mix different searches/accounts.
    const posts = new Map();
    const metrics = new Map();
    const seen = new WeakMap();
    let scope, profile, owner, timer, reader, scan;

    function updateButton() {
      button.hidden = settings.hideButton || !scope || scope.kind === 'other' || dialog.open;
      expand.hidden = scope?.kind !== 'search';
      if (expand.hidden || button.hidden) showShortcuts(false);
      button.classList.toggle('dark', settings.dark ?? matchMedia('(prefers-color-scheme: dark)').matches);
      launchCount.textContent = posts.size;
      button.querySelector('.launch-main').title = `Sort and filter ${posts.size} loaded posts · Alt+Shift+S`;
    }

    function collect(force = false) {
      clearTimeout(timer);
      timer = undefined;
      const next = route(new URL(location.href));
      const account = document.querySelector('[data-testid="AppTabBar_Profile_Link"]')?.pathname?.slice(1).toLowerCase();
      const changedAccount = account && owner && account !== owner;
      const changed = scope?.key !== next.key || changedAccount;
      if (changed) {
        posts.clear();
        profile = null;
        stopScan();
        scope = next;
        if (changedAccount) metrics.clear();
      }
      if (account) owner = account;
      const root = document.querySelector('[data-testid="primaryColumn"]') || document.querySelector('main')
        || document.querySelector('[role="main"]') || document.body;
      let dirty = changed || force;
      let found = 0;
      if (!root || scope.kind === 'other') {
        found = 0;
      } else {
        const articles = root.querySelectorAll('article[data-testid="tweet"], article, [data-testid="tweet"]');
        found = articles.length;
        for (const article of articles) {
          const post = readPost(article, scope, owner);
          if (!post) continue;
          // During a client-side navigation the old column can linger briefly.
          const before = seen.get(article);
          if (before?.id === post.id && before.key !== scope.key) continue;
          seen.set(article, { key: scope.key, id: post.id });
          if (!posts.has(post.id) && posts.size >= 1000) continue;
          const previous = posts.get(post.id);
          if (!previous || !dialog.open || JSON.stringify(previous) !== JSON.stringify(post)) {
            posts.set(post.id, post);
            dirty = true;
          }
        }
      }
      const routeLabel = scope.kind === 'search' ? `X search: "${(scope.query || '').slice(0, 80)}"`
        : scope.kind === 'profile' ? `X profile: @${scope.handle}` : scope.kind === 'home' ? 'X home timeline' : 'X page';
      updateButton();
      if (!dialog.open || scan) return;
      if (scope.kind === 'profile') {
        const header = profileInfo(root, scope.handle, posts.values());
        if (JSON.stringify(header) !== JSON.stringify(profile)) {
          profile = header;
          dirty = true;
        }
      }
      if (!dirty) return;
      // Even a post that has since left the DOM may receive exact counts later.
      const items = [...posts.values()].map(p => {
        const info = metrics.get(p.id);
        const conflict = p.following != null && info?.following != null && p.following !== info.following;
        return { ...p, ...info, following: conflict ? null : (p.following ?? info?.following ?? null) };
      });
      const diagnostic = `${routeLabel} · ${found} article${found === 1 ? '' : 's'} on the page · ${items.length} read`;
      reader.update({ ...scope, posts: items, profile, diagnostic });
    }

    function schedule() {
      if (!timer) timer = setTimeout(collect, 180);
    }
    receive = detail => {
      acceptMetrics(detail, metrics);
      if (dialog.open) collect(true);
    };
    early.forEach(receive);
    early.length = 0;

    function stopScan() {
      if (!scan) return;
      scan = null;
      reader.setBusy(0);
    }

    // One bounded, cancellable user action; X itself does all lazy loading.
    async function scanMore() {
      if (scan) { stopScan(); collect(true); return; }
      if (posts.size >= 1000) return reader.notify('1,000-post limit reached. Reload X to start over.');
      const start = posts.size;
      const token = Symbol();
      scan = token;
      for (let step = 0; step < 8; step++) {
        reader.setBusy(step + 1);
        const top = scrollY;
        window.scrollBy({ top: innerHeight * 0.85, behavior: 'instant' });
        await new Promise(resolve => setTimeout(resolve, scrollY === top ? 1000 : 420));
        if (scan !== token) return;
        collect();
        if (scan !== token) return;
        if (scrollY === top && step >= 2) break;
      }
      stopScan();
      collect(true);
      const added = posts.size - start;
      reader.notify(added ? `${added} more post${added === 1 ? '' : 's'} loaded` : 'No new posts yet. Check the timeline on X.');
    }

    toggle = shortcut => {
      if (dialog.open) return dialog.close();
      reader ??= new Reader(dialog, settings, scanMore, updateButton, entry?.[1]);
      dialog.showModal();
      collect(true);
      reader.focus();
      if (shortcut && scope.kind === 'search') reader.shortcut(shortcut);
    };
    button.addEventListener('click', event => {
      const target = event.target.closest('button');
      if (!target) return;
      if (target === expand) return showShortcuts(shortcuts.hidden);
      toggle(target.dataset.shortcut);
    });
    button.addEventListener('focusout', event => {
      if (!button.contains(event.relatedTarget)) showShortcuts(false);
    });
    button.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !shortcuts.hidden) {
        showShortcuts(false);
        expand.focus();
        event.stopPropagation();
      }
    });
    dialog.addEventListener('close', () => { stopScan(); updateButton(); });
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ['aria-label', 'src', 'poster', 'data-testid'] });
    window.navigation?.addEventListener('navigatesuccess', schedule);
    window.addEventListener('popstate', schedule);
    collect();
    if (openOnReady) toggle();
  }
})();
