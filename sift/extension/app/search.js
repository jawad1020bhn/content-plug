import { isHandle } from './core.js';

export const languages = ['en', 'ar', 'fr', 'es', 'de', 'hi', 'id', 'it', 'ja', 'ko', 'pt', 'ru', 'tr', 'zh'];
const names = new Intl.DisplayNames('en', { type: 'language' });
export const languageName = code => /^[a-z]{2,3}$/.test(code) ? names.of(code) : 'Unknown';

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

// "Most liked" is a window + a floor on X's own likes count. Sift never sorts
// posts — X ranks the results of the query it receives — so this only adds the
// parameters X offers: a date window and a minimum likes threshold.
export const windows = [
  ['all', 'All time', 0],
  ['week', 'This week', 7],
  ['month', 'This month', 30],
  ['year', 'This year', 365]
];

export function windowedLikes(base, windowKey, minLikes) {
  const window = windows.find(([key]) => key === windowKey);
  const terms = String(base ?? '').trim();
  const parts = [terms];
  const days = window?.[2] ?? 0;
  if (days && !/\bsince:/.test(terms)) {
    const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
    parts.push(`since:${since}`);
  }
  const likes = Math.floor(Number(minLikes));
  if (likes > 0 && !/\bmin_faves:/.test(terms)) parts.push(`min_faves:${likes}`);
  return parts.filter(Boolean).join(' ');
}

// The URL contains only X's own query and source. Nothing local is needed.
export function searchURL(query, mode) {
  const url = new URL('https://x.com/search');
  url.searchParams.set('q', query);
  if (mode === 'live') url.searchParams.set('f', 'live');
  return url;
}
