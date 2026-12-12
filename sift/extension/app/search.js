import { defaults, isHandle } from './core.js';

export const quickViews = {
  rising: {
    name: 'Rising now', icon: 'trending-up', by: 'speed',
    hint: 'Posts in the last 24 hours ranked by views per hour',
    filters: { days: 1 }
  },
  newVoices: {
    name: 'New voices', icon: 'user-round-plus', by: 'views',
    hint: 'One top post per author you don’t follow, without reposts',
    filters: { audience: 'outside', unique: true, hideReposts: true }
  },
  gems: {
    name: 'Hidden gems', icon: 'gem', by: 'reach',
    hint: 'One post per account with up to 10K followers, ranked by views per follower',
    filters: { maxFollowers: 10000, unique: true }
  }
};

export function quickOptions(view, kind, current) {
  const { include, exclude, muted } = current;
  return {
    by: view.by,
    filters: { ...defaults(kind), include, exclude, muted, ...view.filters }
  };
}

export const languages = ['en', 'ar', 'fr', 'es', 'de', 'hi', 'id', 'it', 'ja', 'ko', 'pt', 'ru', 'tr', 'zh'];
const names = new Intl.DisplayNames('en', { type: 'language' });
export const languageName = code => /^[a-z]{2,3}$/.test(code) ? names.of(code) : 'Unknown';

// Advanced search runs on X. All other filters run on the results in memory.
const operators = {
  from: 'from', language: 'lang', since: 'since', until: 'until',
  likes: 'min_faves', replies: 'min_replies', reposts: 'min_retweets', media: 'filter'
};

export function buildQuery(fields) {
  const parts = [fields.terms?.trim()];
  const phrase = fields.phrase?.replaceAll('"', '').trim();
  if (phrase) parts.push(`"${phrase}"`);
  for (const word of fields.omit?.split(/[\s,]+/) || []) {
    const term = word.replaceAll('"', '').replace(/^-+/, '');
    if (term) parts.push(`-${term}`);
  }
  for (const [field, op] of Object.entries(operators)) {
    let value = String(fields[field] ?? '').trim();
    if (!value) continue;
    if (field === 'from') {
      value = value.replace(/^@/, '');
      if (!isHandle(value)) throw new Error('Enter one valid X handle.');
    }
    if (op.startsWith('min_') && (!/^\d+$/.test(value) || Number(value) === 0)) continue;
    parts.push(`${op}:${value}`);
  }
  if (fields.since && fields.until && fields.until <= fields.since) throw new Error('“Until” must be after “Since”.');
  if (fields.noReplies) parts.push('-filter:replies');
  if (fields.noReposts) parts.push('-filter:retweets');
  return parts.filter(Boolean).join(' ');
}

// Reopen simple searches without accumulating duplicate operators. Preserve
// arbitrary boolean expressions as raw X syntax, rather than reordering them.
export function unpackQuery(query) {
  if (/[()]|\b(?:OR|AND)\b|\\/.test(query)) return { terms: query };
  const fields = {};
  const words = [];
  for (const token of query.match(/"[^"]*"|\S+/g) || []) {
    const [op, value, extra] = token.split(':');
    const key = Object.keys(operators).find(k => operators[k] === op);
    if (token === '-filter:replies') fields.noReplies = true;
    else if (token === '-filter:retweets') fields.noReposts = true;
    else if (/^".+"$/.test(token) && !fields.phrase) fields.phrase = token.slice(1, -1);
    else if (/^-[\p{L}\p{N}_#@]+$/u.test(token)) fields.omit = [fields.omit, token.slice(1)].filter(Boolean).join(' ');
    else if (key && value && extra == null && !fields[key] && (
      key === 'from' && isHandle(value) || key === 'language' && languages.includes(value) ||
      key === 'media' && ['images', 'videos', 'links', 'media'].includes(value) ||
      op.startsWith('min_') && /^\d+$/.test(value) ||
      ['since', 'until'].includes(key) && /^\d{4}-\d\d-\d\d$/.test(value)
    )) fields[key] = value;
    else words.push(token);
  }
  return { ...fields, terms: words.join(' ') };
}

// The URL contains only X's query, source and an optional opaque local ID.
// Muted words, thresholds and other local preferences stay in extension storage.
export function searchURL(query, mode, id = '') {
  const url = new URL('https://x.com/search');
  url.searchParams.set('q', query);
  if (mode === 'live') url.searchParams.set('f', 'live');
  url.hash = id ? `sift/${id}` : 'sift';
  return url;
}
