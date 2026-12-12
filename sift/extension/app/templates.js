import { icon } from './icons.js';
import { windows } from './search.js';

const logo = '<span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>';

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = value => String(value ?? '').replace(/[&<>"']/g, c => entities[c]);

export const launcher = `<button class="launch-main" aria-label="Open Sift">${logo}<span class="launch-text">Sift</span></button>`;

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
    <button data-run="${escape(id)}" title="${escape(query)}">
      <span class="library-icon">${icon('star', 15)}</span>
      <span class="library-text"><span class="library-name">${escape(name)}</span><span class="library-query">${escape(query)}</span></span>
    </button>
    <button data-edit="${escape(id)}" class="icon-btn" aria-label="Edit ${escape(name)}" title="Edit saved search">${icon('ellipsis', 17)}</button>
  </div>`).join('');
}

function previewBlock(account = null) {
  return `<div class="preview-wrap">
    <div class="preview-label"><span>X query</span><button type="button" class="copy-query" data-action="copy-query" aria-label="Copy X query" title="Copy X query">${icon('copy', 14)}</button></div>
    <output class="preview" aria-live="polite"></output>
  </div>`;
}

function searchForm() {
  return `<form data-go="search" role="search" id="search-form">
    <div class="search-box">${icon('search', 19)}
      <input type="search" name="q" placeholder="Search X" autocomplete="off" enterkeyhint="search" aria-label="Search X" maxlength="500">
      <kbd class="hint-slash" aria-hidden="true">/</kbd>${modes('top')}<button class="submit" aria-label="Search X" title="Run search on X">${icon('arrow-right', 19)}</button>
    </div>
    ${previewBlock()}
  </form>`;
}

// The account variant has its own features: the query is anchored to this
// account — no free-text search box.
function accountForm(account) {
  const handle = escape(account);
  return `<form data-go="search" role="search" id="search-form" class="account-form">
    <div class="search-box account-box">
      <span class="account-avatar" aria-hidden="true">${icon('at-sign', 17)}</span>
      <span class="account-handle">@${handle}</span>
      <span class="account-sub">Posts from this account on X</span>
      ${modes('top')}<button class="submit" aria-label="Search this account on X" title="Run search on X">${icon('arrow-right', 19)}</button>
    </div>
    ${previewBlock(account)}
  </form>`;
}

function windowsSection(account) {
  const heading = account ? 'Most liked from this account' : 'Most liked';
  return `<section class="windows" aria-label="${account ? 'Most liked from this account' : 'Most liked search parameters'}">
    <div class="windows-head"><span class="windows-icon" aria-hidden="true">${icon('heart', 14)}</span><h3>${heading}</h3></div>
    <div class="pill-row" role="group" aria-label="Time window">
      ${windows.map(([key, label]) => `<button type="button" class="pill" data-window="${key}" aria-pressed="${key === 'all'}">${label}</button>`).join('')}
    </div>
    <label class="min-likes">${icon('heart', 14)}<span>Minimum likes</span><input type="number" name="minLikes" min="0" max="999999999" step="1" inputmode="numeric" placeholder="Any" aria-label="Minimum likes"></label>
    <p class="hint">Sift only builds the search — X runs it and ranks the results. Sift never hides, edits or caches posts.</p>
  </section>`;
}

export function shell(account = null) {
  return `<header class="top">
    <div class="brand">${logo}<div class="brand-text"><span class="brand-name">Sift</span><span class="brand-tag">for X</span></div></div>
    <div class="top-actions">${action('theme', 'moon', 'Change theme', 'icon-btn theme-btn')}${action('close', 'x', 'Close Sift', 'icon-btn close-btn')}</div>
  </header>
  <div class="body">
    ${account ? accountForm(account) : searchForm()}
    ${windowsSection(account)}
    <div class="actions-row">
      <button type="button" class="btn" data-action="save-search">${icon('star', 16)}Save search</button>
      <button type="button" class="btn" data-action="advanced">${icon('sliders-horizontal', 16)}Advanced</button>
      <button type="button" class="btn" data-action="info">${icon('circle-question-mark', 16)}Help</button>
    </div>
    <section class="library" aria-label="Saved searches">
      <h3>Saved searches</h3>
      <div class="searches"></div>
    </section>
    <p class="footer-note">Sift builds and sends X's own search — X shows, ranks and keeps the results on its own pages.</p>
  </div>
  <div role="status" class="toast" hidden></div>
  <dialog class="popup" aria-labelledby="popup-title"></dialog>`;
}
