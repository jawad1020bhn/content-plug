import { icon } from './icons.js';
import { escape, modes } from './templates.js';
import { languages, languageName, unpackQuery } from './search.js';

const types = [['', 'Any content'], ['media', 'With media'], ['images', 'Images'], ['videos', 'Videos'], ['links', 'Links']];

const languageOptions = extra => [['', 'Any language'], ...[...new Set([...languages, ...extra].filter(Boolean))].map(code => [code, languageName(code)]).sort((a, b) => a[1].localeCompare(b[1]))];

const options = (pairs, value) => pairs.map(([key, label]) => `<option value="${escape(key)}" ${key === value ? 'selected' : ''}>${escape(label)}</option>`).join('');

function number(name, label, value, minLabel = true) {
  return `<label class="stack">${label}<input name="${name}" aria-label="${label}" type="number" min="0" max="999999999999" step="1" value="${value ? Number(value) : ''}" placeholder="${minLabel ? '0' : 'Any'}"></label>`;
}

function select(name, label, pairs, value, glyph) {
  return `<label class="field select">${icon(glyph, 16)}<select name="${name}" aria-label="${label}">${options(pairs, value)}</select>${icon('chevron-down', 15)}</label>`;
}

function toggle(key, label, checked) {
  return `<label class="switch">${label}<input type="checkbox" name="${key}" role="switch" ${checked ? 'checked' : ''}></label>`;
}

export function popupShell(title, body) {
  return `<div class="card"><div class="popup-top"><h2 id="popup-title">${title}</h2><button type="button" class="icon-btn" data-action="dismiss" aria-label="Close dialog" title="Close dialog">${icon('x', 18)}</button></div>${body}</div>`;
}

export function advanced(query, mode) {
  const f = unpackQuery(query);
  return popupShell('Advanced search', `<form data-go="advanced">
    <p class="tip">Build a query for X. Sift never edits or hides the posts X shows — it only sends X the search.</p>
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
      ${select('media', 'Media on X', types, f.media, 'layers-2')}
      <label><input type="checkbox" name="noReplies" ${f.noReplies ? 'checked' : ''}>No replies</label>
      <label><input type="checkbox" name="noReposts" ${f.noReposts ? 'checked' : ''}>No reposts</label>
    </div>
    <div class="preview"><b>Query preview</b><output aria-live="polite"></output></div>
    <div class="dialog-actions"><button type="button" class="link" data-action="clear-advanced">Clear</button>${modes(mode)}<button class="btn primary">Search X ${icon('arrow-right', 16)}</button></div>
  </form>`);
}

export function searchDetails(search, existing) {
  return popupShell(existing ? 'Edit saved search' : 'Save search', `<form data-go="save-search" data-id="${existing ? escape(search.id) : ''}">
    <p class="tip">Keep this query and X source in this Chrome profile. Running it again loads fresh results from X.</p>
    <label class="stack">Name<input name="label" value="${escape(search.name)}" maxlength="60" required></label>
    <div class="preview"><b>Query · ${search.mode === 'live' ? 'Latest' : 'Top'}</b><p>${escape(search.query)}</p></div>
    <div class="dialog-actions">
      ${existing ? '<button type="button" class="link danger" data-action="delete-search">Delete search</button>' : '<button type="button" class="link" data-action="dismiss">Cancel</button>'}
      <button class="btn primary">${existing ? 'Save changes' : 'Save search'}</button>
    </div>
  </form>`);
}

export function help(settings) {
  const keys = [['Alt + Shift + S', 'Open or close Sift'], ['/', 'Focus search'], ['Esc', 'Close the current popup']];
  return popupShell('Help & settings', `<div class="help-body">
    ${toggle('hideButton', 'Hide the floating button on X', settings.hideButton)}
    <section><h3>Keyboard shortcuts</h3>${keys.map(([key, label]) => `<p>${label}<kbd>${key}</kbd></p>`).join('')}</section>
    <p><b>What Sift does</b> — builds the search you want on X: a query, a date window, a minimum likes floor or the full X operators in the advanced builder. Sift never reads, caches or re-renders posts; the results are X's own and stay on X's page.</p>
    <p><b>Most liked</b> is a window plus a minimum-likes floor on X's own ranking — X ranks the results. Sift never sorts or filters posts itself.</p>
    <p>Settings and saved searches stay in this browser profile. Sift doesn't post, like, follow or otherwise act on X.</p>
  </div>`);
}
