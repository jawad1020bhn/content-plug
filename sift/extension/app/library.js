// Explicit saves have separate keys so two X tabs can save concurrently.
// Keep the original saved: namespace so v1 bookmarks remain available.
const POST = 'saved:';
const SEARCH = 'search:';

export class Library {
  posts = new Map();
  searches = new Map();

  constructor(changed) {
    const update = (key, item) => {
      const prefix = key.startsWith(POST) ? POST : key.startsWith(SEARCH) ? SEARCH : null;
      if (!prefix) return false;
      const map = prefix === POST ? this.posts : this.searches;
      if (item) map.set(item.id, item);
      else map.delete(key.slice(prefix.length));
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

  savePost(post) {
    return chrome.storage.local.set({
      [POST + post.id]: { ...post, following: null, self: false, savedAt: Date.now() }
    });
  }

  removePost(id) { return chrome.storage.local.remove(POST + id); }
  saveSearch(search) { return chrome.storage.local.set({ [SEARCH + search.id]: search }); }
  removeSearch(id) { return chrome.storage.local.remove(SEARCH + id); }
}
