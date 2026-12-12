import { icon } from './icons.js';
import { windows } from './search.js';

const logo = '<span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>';

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = value => String(value ?? '').replace(/[&<>"']/g, c => entities[c]);

export const launcher = `<button class="launch-main" aria-label="Open Sift">${logo}Sift</button>`;

export function action(name, glyph, label, cls = 'icon-btn') {
  return `<button type="button" class="${cls}" data-action="${name}" aria-label="${label}" title="${label}">${icon(glyph)}</button>`;
}

export function modes(mode) {
  return `<span class="mode"><select name="mode" aria-label="X search source" title="Choose the results X loads">
    <option value="top">Top</option><option value="live" ${mode === 'live' ? 'selected' : ''}>Latest</option>
  </select>${icon('chevron-down', 14)}</span>`;
}

export function library(searches) {
  if (!searches.length) return `<p class="library-hint">Use <b>Save search</b> to keep a query here.</p>`;
  return searches.map(({ id, name, query }) => `<div class="library-row">
    <button data-run="${escape(id)}" title="${escape(query)}">${icon('star', 16)}<span>${escape(name)}</span></button>
    <button data-edit="${escape(id)}" class="icon-btn" aria-label="Edit ${escape(name)}" title="Edit saved search">${icon('ellipsis', 17)}</button>
  </div>`).join('');
}

function searchForm() {
  return `<form data-go="search" role="search" id="search-form">
    <div class="search-box">${icon('search', 19)}
      <input type="search" name="q" placeholder="Search X" autocomplete="off" aria-label="Search X" maxlength="500">
      <kbd>/</kbd>${modes('top')}<button class="submit" aria-label="Search X" title="Run search on X">${icon('arrow-right', 19)}</button>
    </div>
    <output class="preview" aria-live="polite"></output>
  </form>`;
}

// The account variant has its own features: the query is anchored to this
// account — no free-text search box.
function accountForm(account) {
  const handle = escape(account);
  return `<form data-go="search" role="search" id="search-form" class="account-form">
    <div class="search-box account-box">${icon('at-sign', 19)}
      <span class="account-handle">@${handle}</span>
      <span class="account-sub">Posts from this account on X</span>
      ${modes('top')}<button class="submit" aria-label="Search this account on X" title="Run search on X">${icon('arrow-right', 19)}</button>
    </div>
    <output class="preview" aria-live="polite"></output>
  </form>`;
}

export function shell(account = null) {
  return `<header class="top">
    <div class="brand">${logo}Sift <small>for X</small></div>
    <div class="top-actions">${action('theme', 'moon', 'Change theme', 'icon-btn theme-btn')}${action('close', 'x', 'Close Sift', 'icon-btn close-btn')}</div>
  </header>
  ${account ? accountForm(account) : searchForm()}
  <section class="windows" aria-label="${account ? 'Most liked from this account' : 'Most liked search parameters'}">
    <h3>${account ? 'Most liked from this account' : 'Most liked'}</h3>
    <div class="pill-row" role="group" aria-label="Time window">
      ${windows.map(([key, label]) => `<button type="button" class="pill" data-window="${key}" aria-pressed="${key === 'all'}">${label}</button>`).join('')}
    </div>
    <label class="min-likes">Minimum likes <input type="number" name="minLikes" min="0" max="999999999" step="1" inputmode="numeric" placeholder="Any" aria-label="Minimum likes"></label>
    <p class="hint">Sift only builds the search — X runs it and ranks the results. Sift never hides, edits or caches posts.</p>
  </section>
  <div class="actions-row">
    <button type="button" class="btn" data-action="save-search">${icon('star', 16)}Save search</button>
    <button type="button" class="btn" data-action="advanced">${icon('sliders-horizontal', 16)}Advanced</button>
    <button type="button" class="btn" data-action="info">${icon('circle-question-mark', 16)}Help</button>
  </div>
  <section class="library" aria-label="Saved searches">
    <h3>Saved searches</h3>
    <div class="searches"></div>
  </section>
  <p class="footer-note">Sift builds and sends X's own search. X shows, ranks and keeps the results on its own pages.</p>
  <div role="status" class="toast" hidden></div>
  <dialog class="popup" aria-labelledby="popup-title"></dialog>`;
}
