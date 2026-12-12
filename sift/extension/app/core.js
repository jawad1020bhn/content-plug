// Sift for X — the only pure helpers it keeps. Everything that ranks, filters
// or renders posts is gone: Sift builds X's own search and X shows the results.
const reserved = new Set([
  'about', 'account', 'bookmarks', 'communities', 'compose', 'connect_people',
  'download', 'explore', 'flow', 'hashtag', 'help', 'home', 'i', 'jobs', 'lists',
  'login', 'logout', 'messages', 'notifications', 'privacy', 'search', 'settings',
  'share', 'signup', 'tos', 'topics', 'verified', 'who_to_follow'
]);

export function isHandle(value) {
  return /^[A-Za-z0-9_]{1,15}$/.test(value) && !reserved.has(value.toLowerCase());
}

// Which X page we are on. Drives whether the launcher button is visible.
export function route(url) {
  const path = url.pathname.replace(/\/+$/, '');
  if (path === '/home') return { key: 'home', kind: 'home' };
  if (path === '/search') {
    const query = url.searchParams.get('q') || '';
    const key = [query, ...['f','pf','lf'].map(k => url.searchParams.get(k))];
    const mode = key[1] === 'live' ? 'live' : 'top';
    // A native People/Media tab or filters is not the same result set as an
    // unrestricted Top or Latest search for the same text.
    const restricted = Boolean(key[1] && key[1] !== mode || key[2] || key[3]);
    return { key: `search:${JSON.stringify(key)}`, kind: 'search', query, mode, restricted };
  }
  const profile = /^\/([^/]+)(?:\/with_replies)?$/.exec(path);
  if (profile && isHandle(profile[1])) {
    return { key: path.toLowerCase(), kind: 'profile', handle: profile[1] };
  }
  return { key: 'other', kind: 'other' };
}
