(() => {
  // Register at document_start; X can finish its first request before DOM ready.
  const asset = name => chrome.runtime.getURL(`app/${name}`);
  const domReady = document.readyState !== 'loading' ? Promise.resolve()
    : new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  Promise.all([
    import(asset('core.js')), import(asset('reader.js')),
    chrome.storage.local.get('settings'), fetch(asset('style.css')).then(r => r.text()), domReady
  ]).then(start).catch(error => console.warn('Sift could not start. Reload X.', error));

  function start([{ route }, { Reader, launcher }, { settings = {} }, css]) {
    const host = document.createElement('div');
    host.id = 'sift-for-x';
    const shadow = host.attachShadow({ mode: 'closed' });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    shadow.adoptedStyleSheets = [sheet];
    const scrim = document.createElement('div');
    scrim.className = 'scrim';
    scrim.hidden = true;
    const button = document.createElement('div');
    button.className = 'launcher';
    button.innerHTML = launcher;
    button.hidden = true;
    const dialog = document.createElement('dialog');
    dialog.className = 'reader';
    dialog.setAttribute('aria-label', 'Sift for X');
    dialog.dir = 'ltr';
    dialog.lang = 'en';
    shadow.append(scrim, button, dialog);
    document.documentElement.append(host);
    document.fonts.add(new FontFace('SiftGeist', `url(${asset('Geist.woff2')})`, { weight: '100 900' }));

    let scope, reader;

    function updateButton() {
      const on = Boolean(scope && scope.kind !== 'other' && !dialog.open && !settings.hideButton);
      button.hidden = !on;
      button.classList.toggle('dark', settings.dark ?? matchMedia('(prefers-color-scheme: dark)').matches);
      scrim.hidden = dialog.open ? false : true;
    }

    function scan() {
      const next = route(new URL(location.href));
      if (next.key === scope?.key) return;
      scope = next;
      updateButton();
    }
    const schedule = (() => {
      let timer = null;
      return () => {
        if (timer) return;
        timer = setTimeout(() => { timer = null; scan(); }, 180);
      };
    })();

    function toggle() {
      if (dialog.open) return dialog.close();
      reader ??= new Reader(dialog, settings, updateButton);
      scope = route(new URL(location.href));
      reader.build(scope);
      dialog.show();
      updateButton();
      reader.focus();
    }

    button.addEventListener('click', () => toggle());
    dialog.addEventListener('close', () => {
      if (reader?.popup?.open) reader.popup.close();
      updateButton();
    });
    scrim.addEventListener('click', () => {
      if (!dialog.open) return;
      if (reader?.popup?.open) reader.popup.close();
      else dialog.close();
    });
    chrome.runtime.onMessage.addListener((message, sender, respond) => {
      if (sender.id === chrome.runtime.id && message.type === 'sift:toggle') {
        toggle();
        respond(true);
      }
      return true;
    });
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    window.navigation?.addEventListener('navigatesuccess', schedule);
    window.addEventListener('popstate', schedule);
    scan();
  }
})();
