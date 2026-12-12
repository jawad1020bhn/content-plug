import { minimums } from './core.js';
import { icon } from './icons.js';
import { action, escape, modes } from './templates.js';
import { languages, languageName, unpackQuery } from './search.js';

const ranges = [[0, 'Any time'], [1/24, 'Last hour'], [1, 'Last 24 hours'], [7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 3 months'], [365, 'Last year']];
const types = [['all', 'All post types'], ['text', 'Text only'], ['images', 'Images'], ['videos', 'Videos'], ['links', 'Links']];
const authors = [['all', 'Everyone'], ['outside', 'Not following'], ['following', 'Following']];
const numeric = { minLikes: 'Likes', minViews: 'Views', minReposts: 'Reposts', minReplies: 'Replies', minBookmarks: 'Bookmarks', minRate: 'Engagement %' };
const flags = { unique: 'One per author', verified: 'Verified only', hideReplies: 'No replies', hideReposts: 'No reposts' };
const find = (pairs, value) => pairs.find(([key]) => key === value)?.[1];
const options = (pairs, value) => pairs.map(([key, label]) => `<option value="${escape(key)}" ${key === value ? 'selected' : ''}>${escape(label)}</option>`).join('');
const languageOptions = extra => [['', 'Any language'], ...[...new Set([...languages, ...extra].filter(Boolean))].map(code => [code, languageName(code)]).sort((a, b) => a[1].localeCompare(b[1]))];

function select(name, label, pairs, value, glyph) {
  return `<label class="field select">${icon(glyph, 16)}<select name="${name}" aria-label="${label}">${options(pairs, value)}</select>${icon('chevron-down', 15)}</label>`;
}

function number(name, label, value, minLabel = true) {
  return `<label class="stack">${label}<input name="${name}" aria-label="${minLabel ? 'Minimum ' : ''}${label}" type="number" min="0" max="999999999999" step="${name === 'minRate' ? '0.1' : '1'}" value="${value ? Number(value) : ''}" placeholder="${minLabel ? '0' : 'Any'}"></label>`;
}

function toggle(key, label, checked) {
  return `<label class="switch">${label}<input type="checkbox" name="${key}" role="switch" ${checked ? 'checked' : ''}></label>`;
}

function group(name, label, content) {
  return `<details data-section="${name}"><summary>${label}${icon('chevron-down', 15)}</summary><div class="stack group">${content}</div></details>`;
}

export function controls(f, tab) {
  const audience = ['home', 'search'].includes(tab);
  return `<div class="panel-head">
    <h2>${icon('funnel', 17)}Filters</h2><button class="link" data-action="reset">${icon('rotate-ccw', 14)} Reset</button>
    ${action('close-sheet', 'x', 'Close filters', 'icon-btn in-sheet')}
  </div>
  <div class="filter-content">
    <label class="field">${icon('search', 16)}<input type="search" name="include" value="${escape(f.include)}" placeholder="Find in results" aria-label="Find in results" maxlength="180"></label>
    ${audience ? `<fieldset class="audience"><legend>Authors</legend>
      ${authors.map(([key, label]) => `<label><input type="radio" aria-label="${label}" name="audience" value="${key}" ${key === f.audience ? 'checked' : ''}>${label}<span data-count="${key}"></span></label>`).join('')}
      ${toggle('unique', 'One post per author', f.unique)}
    </fieldset>` : ''}
    <div class="filter-block">
      <h3>Content</h3>
      ${select('days', 'Time range', ranges, f.days, 'calendar-days')}
      ${select('type', 'Post type', types, f.type, 'layers-2')}
      ${select('language', 'Language', languageOptions([f.language]), f.language, 'globe')}
    </div>
    ${group('metrics', 'Minimum engagement', `<div class="two">${Object.keys(minimums).map(k => number(k, numeric[k], f[k])).join('')}</div>`)}
    ${group('people', 'Account filters', `
      <label class="stack">Only this author<span class="field">${icon('at-sign', 15)}<input name="author" placeholder="username" maxlength="16" value="${escape(f.author)}"></span></label>
      ${number('maxFollowers', 'Maximum followers', f.maxFollowers, false)}
      ${toggle('verified', 'Verified accounts only', f.verified)}
      ${tab === 'saved' ? toggle('unique', 'One post per author', f.unique) : ''}`)}
    ${group('hide', 'Hide & mute', `
      ${toggle('hideReplies', 'Hide replies', f.hideReplies)}
      ${toggle('hideReposts', 'Hide reposts', f.hideReposts)}
      <label class="stack">Muted words<input type="search" name="exclude" value="${escape(f.exclude)}" placeholder="Comma-separated phrases" maxlength="600"></label>`)}
  </div>
  <div class="in-sheet apply-bar"><button class="btn primary" data-action="close-sheet"></button></div>`;
}

export function filterTags(f) {
  const tags = [];
  if (f.include.trim()) tags.push(['include', `Contains: ${f.include}`]);
  if (f.audience !== 'all') tags.push(['audience', find(authors, f.audience)]);
  if (f.author.trim()) tags.push(['author', `Only @${f.author.trim().replace(/^@/, '')}`]);
  if (f.days) tags.push(['days', find(ranges, f.days)]);
  if (f.type !== 'all') tags.push(['type', find(types, f.type)]);
  if (f.language) tags.push(['language', languageName(f.language)]);
  for (const [key, label] of Object.entries(numeric)) {
    if (f[key] > 0) tags.push([key, `${label} ≥ ${f[key].toLocaleString('en')}`]);
  }
  if (f.maxFollowers > 0) tags.push(['maxFollowers', `Followers ≤ ${f.maxFollowers.toLocaleString('en')}`]);
  for (const [key, label] of Object.entries(flags)) if (f[key]) tags.push([key, label]);
  if (f.exclude.trim()) tags.push(['exclude', `Muted: ${f.exclude}`]);
  for (const handle of f.muted) tags.push([`@${handle}`, `Hidden: @${handle}`]);
  return tags;
}

export function chips(tags) {
  if (!tags.length) return '';
  return tags.map(([key, label]) => `<button class="chip" data-clear="${escape(key)}" aria-label="Remove ${escape(label)}" title="Remove ${escape(label)}"><span>${escape(label)}</span>${icon('x', 13)}</button>`).join('')
    + (tags.length > 1 ? '<button class="link" data-action="clear-all">Clear all</button>' : '');
}

export function popupShell(title, body) {
  return `<div class="popup-top"><h2 id="popup-title">${title}</h2>${action('dismiss', 'x', 'Close dialog')}</div>${body}`;
}

export function advanced(query, mode) {
  const f = unpackQuery(query);
  return popupShell('Advanced search', `<form data-go="advanced">
    <p class="tip">Build a query for X. The filters in Sift only narrow posts after they load.</p>
    <label class="stack">Search terms<input name="terms" value="${escape(f.terms)}" maxlength="500" placeholder="Keywords, hashtags or X operators"></label>
    <div class="two">
      <label class="stack">Exact phrase<input name="phrase" value="${escape(f.phrase)}" maxlength="160" placeholder="These words together"></label>
      <label class="stack">Exclude words<input name="omit" value="${escape(f.omit)}" maxlength="160" placeholder="Separate with commas"></label>
      <label class="stack">From account<input name="from" value="${escape(f.from)}" placeholder="@username" maxlength="16"></label>
      <label class="stack">Language<select name="language">${options(languageOptions([]), f.language)}</select></label>
      <label class="stack">Since<input type="date" name="since" value="${escape(f.since)}"></label>
      <label class="stack">Until (exclusive)<input type="date" name="until" value="${escape(f.until)}"></label>
    </div>
    <div class="three">${['likes', 'reposts', 'replies'].map(name => number(name, `Min. ${name}`, f[name], false)).join('')}</div>
    <div class="constraints">
      ${select('media', 'Media on X', [['', 'Any content'], ['media', 'With media'], ...types.slice(2)], f.media, 'layers-2')}
      <label><input type="checkbox" name="noReplies" ${f.noReplies ? 'checked' : ''}>No replies</label>
      <label><input type="checkbox" name="noReposts" ${f.noReposts ? 'checked' : ''}>No reposts</label>
    </div>
    <div class="preview"><b>Query preview</b><output aria-live="polite"></output></div>
    <div class="dialog-actions"><button type="button" class="link" data-action="clear-advanced">Clear</button>${modes(mode)}<button class="btn primary">Search X ${icon('arrow-right', 16)}</button></div>
  </form>`);
}

export function searchDetails(search, existing) {
  return popupShell(existing ? 'Edit saved search' : 'Save search', `<form data-go="save-search" data-id="${existing ? escape(search.id) : ''}">
    <p class="tip">Keep this query, X source, sort and filters in this Chrome profile. Running it again loads fresh results from X.</p>
    <label class="stack">Name<input name="label" value="${escape(search.name)}" maxlength="60" required></label>
    <div class="preview"><b>Query · ${search.mode === 'live' ? 'Latest' : 'Top'}</b><p>${escape(search.query)}</p></div>
    <div class="dialog-actions">
      ${existing ? '<button type="button" class="link danger" data-action="delete-search">Delete search</button>' : '<button type="button" class="link" data-action="dismiss">Cancel</button>'}
      <button class="btn primary">${existing ? 'Save changes' : 'Save search'}</button>
    </div>
  </form>`);
}

export function profileDialog() {
  return popupShell('Open a profile', `<form data-go="profile"><label class="field">${icon('at-sign', 17)}<input name="handle" aria-label="X handle" placeholder="username" pattern="@?[A-Za-z0-9_]{1,15}" required maxlength="16"></label><button class="btn primary">Open</button></form>`);
}

export function help(settings) {
  const keys = [['Alt + Shift + S', 'Open or close Sift'], ['/', 'Focus X search'], ['J / K', 'Next / previous result'], ['S', 'Save the focused post'], ['Esc', 'Close the current panel']];
  return popupShell('Help & settings', `<div class="help-body">
    ${toggle('hideButton', 'Hide the floating button on X', settings.hideButton)}
    <section><h3>Keyboard shortcuts</h3>${keys.map(([key, label]) => `<p>${label}<kbd>${key}</kbd></p>`).join('')}</section>
    <p><b>Load more</b> scrolls up to eight screens behind the reader. Sift ranks the first 1,000 distinct posts loaded in this timeline, not an entire account.</p>
    <p><b>Not following</b> requires a confirmed relationship. Unknown accounts and your own posts are excluded. Reload X after changing who you follow.</p>
    <p>Counts may be rounded. Missing values sort last. Choose a metric on a card to rank by it.</p>
    <p>Settings, saved searches and saved posts are stored locally. Sift doesn’t post, follow or like anything for you.</p>
  </div>`);
}
