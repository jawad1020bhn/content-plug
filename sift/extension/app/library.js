// A saved search is just a query + source. It stores no results, no posts —
// running it always loads fresh results from X.
const SEARCH = 'search:';

export class Library {
  searches = new Map();

  constructor(changed) {
    const update = (key, item) => {
      if (!key.startsWith(SEARCH)) return false;
      if (item) this.searches.set(item.id, item);
      else this.searches.delete(key.slice(SEARCH.length));
      return true;
    };
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      let dirty = false;
      for (const [key, change] of Object.entries(changes)) {
        if (update(key, change.newValue)) dirty = true;
      }
      if (dirty) changed();
    });
    this.ready = chrome.storage.local.get(null).then(items => {
      for (const [key, item] of Object.entries(items)) update(key, item);
      changed();
    });
  }

  saveSearch(search) { return chrome.storage.local.set({ [SEARCH + search.id]: search }); }
  removeSearch(id) { return chrome.storage.local.remove(SEARCH + id); }
}
