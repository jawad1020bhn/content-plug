const reserved = new Set([
  'about', 'account', 'bookmarks', 'communities', 'compose', 'connect_people',
  'download', 'explore', 'flow', 'hashtag', 'help', 'home', 'i', 'jobs', 'lists',
  'login', 'logout', 'messages', 'notifications', 'privacy', 'search', 'settings',
  'share', 'signup', 'tos', 'topics', 'verified', 'who_to_follow'
]);

export function isHandle(value) {
  return /^[A-Za-z0-9_]{1,15}$/.test(value) && !reserved.has(value.toLowerCase());
}

export function route(url) {
  const path = url.pathname.replace(/\/+$/, '');
  if (path === '/home') return { key: 'home', kind: 'home' };
  if (path === '/search') {
    const query = url.searchParams.get('q') || '';
    const key = [query, ...['f','pf','lf'].map(k => url.searchParams.get(k))];
    const mode = key[1] === 'live' ? 'live' : 'top';
    // A native People/Media tab or People You Follow filter is not the same
    // result set as an unrestricted Top or Latest search for the same text.
    const restricted = Boolean(key[1] && key[1] !== mode || key[2] || key[3]);
    return { key: `search:${JSON.stringify(key)}`, kind: 'search', query, mode, restricted };
  }
  const profile = /^\/([^/]+)(?:\/with_replies)?$/.exec(path);
  if (profile && isHandle(profile[1])) {
    return { key: path.toLowerCase(), kind: 'profile', handle: profile[1] };
  }
  return { key: 'other', kind: 'other' };
}

// Unknown counts are not zeros. Prefer exact counts when X supplies them;
// abbreviated text (including decimal commas) is the last resort.
export function parseCount(raw) {
  const text = String(raw ?? '').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632)
    .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776).replaceAll('٫', '.').replaceAll('٬', ',');
  const match = text.match(/(\d+(?:[.,\s]\d+)*)\s*([KMB]\b|万|億|ألف|مليون)?/i);
  if (!match) return null;
  const factor = { K: 1e3, M: 1e6, B: 1e9, '万': 1e4, '億': 1e8, 'ألف': 1e3, 'مليون': 1e6 }[match[2]?.toUpperCase()];
  const digits = match[1].replace(/\s/g, '');
  const value = factor ? Number(digits.replace(',', '.')) * factor : Number(digits.replace(/[.,]/g, ''));
  return Number.isFinite(value) ? Math.round(value) : null;
}

export function defaults(kind) {
  return {
    days: 0, type: 'all', language: '', audience: 'all', author: '', unique: false,
    minLikes: 0, minViews: 0, minReplies: 0, minReposts: 0, minBookmarks: 0, minRate: 0, maxFollowers: 0,
    include: '', exclude: '', muted: [], hideReplies: false, hideReposts: kind === 'profile', verified: false
  };
}

export const sorts = {
  views: ['Most viewed', 'chart-no-axes-column'],
  speed: ['Views per hour', 'trending-up', 'Average views per hour since publication. Posts under an hour old count as one hour.'],
  reach: ['Reach ratio', 'gem', 'Views divided by author followers. A ratio of 3× means three views per follower, not three unique viewers.'],
  likes: ['Most liked · all time', 'heart'],
  likes7: ['Most liked this week', 'heart', 'Likes across the last 7 days.'],
  likes30: ['Most liked this month', 'heart', 'Likes across the last 30 days.'],
  likes365: ['Most liked this year', 'heart', 'Likes across the last 12 months.'],
  reposts: ['Most reposted', 'repeat-2'],
  replies: ['Most replies', 'message-circle'],
  bookmarks: ['Most bookmarked', 'bookmark'],
  rate: ['Engagement rate', 'percent', 'Likes, replies and reposts divided by views.'],
  newest: ['Newest first', 'clock'],
  oldest: ['Oldest first', 'history'],
  original: ['Original order', 'list']
};

export function rate(post) {
  const { likes, replies, reposts, views } = post;
  if (!views || likes == null || replies == null || reposts == null) return null;
  return 100 * (likes + replies + reposts) / views;
}

export function score(p, by, now = Date.now()) {
  if (by === 'rate') return rate(p);
  if (by === 'speed') {
    if (p.date == null || p.views == null) return null;
    return p.views / Math.max(1, (now - p.date) / 3600000);
  }
  if (by === 'reach') return p.followers && p.views != null ? p.views / p.followers : null;
  if (by === 'newest') return p.date;
  if (by === 'oldest') return p.date == null ? null : -p.date;
  return p[by];
}

// Windowed likes sorts rank the posts from a recent window by likes. The base
// metric stays 'likes'; the window is applied as a hard date cutoff in rank().
export const metricOf = by => ({ likes7: 'likes', likes30: 'likes', likes365: 'likes' }[by] || by);
export const windowOf = { likes7: 7, likes30: 30, likes365: 365 };

export const minimums = {
  minLikes: 'likes', minViews: 'views', minReplies: 'replies', minReposts: 'reposts',
  minBookmarks: 'bookmarks', minRate: 'rate'
};

function hasType(p, type) {
  switch (type) {
    case 'text': return !p.images.length && !p.video && !p.link;
    case 'images': return p.images.length && !p.video;
    case 'videos': return p.video;
    case 'links': return p.link;
    default: return true;
  }
}

export function rank(posts, f, by, now = Date.now()) {
  const window = windowOf[by];
  const windowCutoff = window ? now - window * 86400000 : null;
  const effectiveBy = metricOf(by);
  const include = f.include.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const exclude = f.exclude.toLowerCase().split(',').map(word => word.trim()).filter(Boolean);
  const author = f.author?.trim().replace(/^@/, '').toLowerCase();
  const muted = new Set(f.muted);
  const thresholds = Object.entries(minimums).filter(([key]) => f[key] > 0);
  const audience = { all: 0, outside: 0, following: 0 };
  let unknown = 0, missingFollowers = 0;
  const matches = posts.filter(p => {
    if (windowCutoff && (p.date == null || p.date < windowCutoff)) return false;
    if ((f.hideReplies && p.reply) || (f.hideReposts && p.repost) || (f.verified && !p.verified)) return false;
    if (f.days && (p.date == null || p.date < now - f.days * 86400000)) return false;
    if (!hasType(p, f.type) || (f.language && f.language !== p.language)) return false;
    if (thresholds.some(([key, metric]) => !(score(p, metric, now) >= f[key]))) return false;
    const handle = p.handle.toLowerCase();
    if ((author && author !== handle) || muted.has(handle)) return false;
    const text = `${p.text} @${p.handle} ${p.name}`.toLowerCase();
    if (!include.every(term => text.includes(term)) || exclude.some(term => text.includes(term))) return false;
    if (f.maxFollowers > 0) {
      if (p.followers == null) { missingFollowers++; return false; }
      if (p.followers > f.maxFollowers) return false;
    }
    // Facet counts reflect the other filters, before limiting to one post per author.
    audience.all++;
    if (p.self) return f.audience === 'all';
    if (typeof p.following !== 'boolean') {
      if (f.audience !== 'all') unknown++;
      return f.audience === 'all';
    }
    const group = p.following ? 'following' : 'outside';
    audience[group]++;
    return f.audience === 'all' || f.audience === group;
  });
  if (effectiveBy !== 'original') {
    matches.sort((a, b) => (score(b, effectiveBy, now) ?? -Infinity) - (score(a, effectiveBy, now) ?? -Infinity));
  }
  // Always rank first. The author view and the diversity filter must agree on
  // which post wins, even when the author's best post was loaded last.
  const groups = new Map();
  for (const post of matches) {
    const handle = post.handle.toLowerCase();
    if (!groups.has(handle)) groups.set(handle, { best: post, count: 0 });
    groups.get(handle).count++;
  }
  const authors = [...groups.values()];
  const results = f.unique ? authors.map(group => group.best) : matches;
  return { results, authors, audience, unknown, missingFollowers };
}
