import { metricOf, score, sorts } from './core.js';
import { icon } from './icons.js';
import { quickViews } from './search.js';

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = value => String(value ?? '').replace(/[&<>"']/g, c => entities[c]);
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' });
const logo = '<span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>';
const pages = [['search', 'search', 'Search'], ['home', 'house', 'Home'], ['profile', 'user-round', 'Profile'], ['saved', 'bookmark', 'Saved posts']];
const layouts = [['list', 'layout-list', 'Feed'], ['compact', 'rows-3', 'Compact'], ['grid', 'layout-grid', 'Grid']];

export const launcher = `<button class="launch-main" aria-label="Sift posts">${logo}Sift<span class="launch-count"></span></button>
  <button class="launch-more" aria-label="Search shortcuts" aria-expanded="false">${icon('chevron-up', 16)}</button>
  <div class="launch-options" hidden>
    <button data-shortcut="outside">${icon('user-round-plus')}Not following</button>
    <button data-shortcut="rising">${icon('trending-up')}Rising now</button>
    <button data-shortcut="advanced">${icon('sliders-horizontal')}Advanced search</button>
  </div>`;

export function action(name, glyph, label, cls = 'icon-btn') {
  return `<button type="button" class="${cls}" data-action="${name}" aria-label="${label}" title="${label}">${icon(glyph)}</button>`;
}

function navigation() {
  return `<aside class="rail" aria-label="Navigation">
    <div class="brand">${logo}Sift <small>for X</small>${action('close-sheet', 'x', 'Close navigation', 'icon-btn in-sheet')}</div>
    <nav aria-label="Sources">${pages.map(([page, glyph, label]) => `
      <button data-page="${page}">${icon(glyph, 19)}${label}${page === 'saved' ? '<span class="saved-count counter"></span>' : ''}</button>`).join('')}
    </nav>
    <section class="quick">
      <h3>Quick views</h3>
      ${Object.entries(quickViews).map(([key, view]) => `<button data-quick="${key}" title="${view.hint}">${icon(view.icon, 18)}${view.name}</button>`).join('')}
    </section>
    <section class="library"><h3>Saved searches</h3><div class="searches"></div></section>
    <div class="rail-bottom"><button data-action="info">${icon('circle-question-mark', 19)}Help & settings<kbd>?</kbd></button></div>
  </aside>`;
}

export function library(searches) {
  if (!searches.length) return `<p class="library-hint">Use <b>Save search</b> to keep a query and its filters here.</p>`;
  return searches.map(({ id, name, query }) => `<div class="library-row">
    <button data-run="${escape(id)}" title="${escape(query)}">${icon('star', 16)}<span>${escape(name)}</span></button>
    <button data-edit="${escape(id)}" class="icon-btn" aria-label="Edit ${escape(name)}" title="Edit saved search">${icon('ellipsis', 17)}</button>
  </div>`).join('');
}

export function modes(mode) {
  return `<span class="mode"><select name="mode" aria-label="X search source" title="Choose the results X loads before Sift ranks them">
    <option value="top">Top</option><option value="live" ${mode === 'live' ? 'selected' : ''}>Latest</option>
  </select>${icon('chevron-down', 14)}</span>`;
}

function topbar() {
  return `<header><div class="wide topbar">
    ${action('navigation', 'menu', 'Open navigation', 'icon-btn nav-trigger')}
    <form data-go="search" role="search">
      <div class="search-box">${icon('search', 19)}
        <input type="search" name="q" placeholder="Search X" autocomplete="off" aria-label="Search X" maxlength="500" required>
        <kbd>/</kbd>${modes('top')}<button class="submit" aria-label="Search" title="Run search on X">${icon('arrow-right', 19)}</button>
      </div>
      <button type="button" class="btn advanced" data-action="advanced" title="Advanced search" aria-label="Advanced search">${icon('sliders-horizontal', 16)}<span>Advanced</span></button>
    </form>
    <div class="window-actions">
      ${action('theme', 'moon', 'Change theme', 'icon-btn theme-btn')}
      <button class="back" data-action="close" aria-label="Back to X" title="Back to X (Esc)"><span>Back to X</span><kbd>Esc</kbd>${icon('x', 20)}</button>
    </div>
  </div></header>`;
}

export function shell() {
  return `<div class="app">
    <div class="nav-slot">${navigation()}</div>
    <div class="desk">${topbar()}
      <div class="viewport" tabindex="-1">
        <div class="wide workspace">
          <main>
            <div class="heading">
              <div class="source"></div>
              <div class="source-actions">
                <button class="btn" data-action="profile">${icon('arrow-left-right', 16)}Switch profile</button>
                <button class="btn" data-action="save-search">${icon('star', 16)}Save search</button>
                <button class="btn primary" data-action="more" title="Scroll X to load more posts"></button>
              </div>
            </div>
            <div class="summary" aria-label="Result summary" hidden></div>
            <div class="applied"></div>
            <div class="tools">
              <div class="tabs" role="group" aria-label="Result type">
                <button data-view="posts">Posts<span class="counter post-count"></span></button>
                <button data-view="authors">Authors<span class="counter author-count"></span></button>
              </div>
              <div class="tool-actions">
                <label class="sort">${icon('arrow-up-down', 15)}<select name="sort" aria-label="Rank by">${Object.entries(sorts).map(([key, [label]]) => `<option value="${key}">${label}</option>`).join('')}</select>${icon('chevron-down', 14)}</label>
                <div class="layouts" role="group" aria-label="Post layout">${layouts.map(([key, glyph, label]) => `
                  <button data-layout="${key}" class="icon-btn" aria-label="${label} view" title="${label} view">${icon(glyph, 16)}</button>`).join('')}</div>
                <button class="btn filter-trigger" data-action="filters" aria-label="Open filters">${icon('funnel', 16)}<span>Filters</span><b></b></button>
              </div>
            </div>
            <div class="notice" role="status"></div>
            <div class="results"></div>
            <footer></footer>
          </main>
          <div class="filter-slot"><aside class="filter-panel" aria-label="Filter loaded posts"></aside></div>
        </div>
      </div>
    </div>
  </div>
  <dialog class="sheet"></dialog>
  <dialog class="popup" aria-labelledby="popup-title"></dialog>
  <dialog class="menu" aria-label="Post actions"></dialog>
  <div role="status" class="toast" hidden></div>`;
}

function avatar(person) {
  if (person.avatar) return `<img class="avatar" src="${escape(person.avatar)}" referrerpolicy="no-referrer" alt="">`;
  const color = person.handle.charCodeAt(0) % 5;
  return `<span class="avatar fallback c${color}" aria-hidden="true">${escape(person.handle[0].toUpperCase())}</span>`;
}

function name(person) {
  return `<strong dir="auto">${escape(person.name)}</strong>${person.verified ? `<span class="verified" title="Verified">${icon('badge-check', 17)}</span>` : ''}`;
}

function size(value) {
  return value == null ? '' : `${compact.format(value)} followers`;
}

export function heading(feed, tab) {
  const count = feed.posts.length;
  const loaded = `${count.toLocaleString('en')} post${count === 1 ? '' : 's'} loaded`;
  if (tab === 'profile') {
    const p = feed.profile;
    return `${avatar(p)}<div class="identity"><h1>${name(p)}</h1><p>@${escape(p.handle)} · ${loaded}${p.followers == null ? '' : ` · ${size(p.followers)}`}</p></div>`;
  }
  const headings = {
    search: ['Search results', `${loaded} from X · ${feed.restricted ? 'Filtered by X' : feed.mode === 'live' ? 'Latest' : 'Top'}`],
    home: ['Home feed', `${loaded} from your timeline`],
    saved: ['Saved posts', 'Local snapshots, separate from X bookmarks'],
    other: ['Explore X', 'Search above or choose a profile to get started']
  };
  const [title, note] = headings[tab];
  return `<div><h1>${title}</h1><p>${note}</p></div>`;
}

export function loadingLabel(progress) {
  return progress ? `${icon('loader-circle', 16)}Stop · ${progress}/8` : `${icon('arrow-down', 16)}Load more`;
}

const statLabels = { replies: 'Replies', reposts: 'Reposts', likes: 'Likes', views: 'Views', bookmarks: 'Bookmarks', rate: 'Engagement rate', speed: 'Views per hour', reach: 'Reach ratio' };

function statValue(key, value) {
  if (value == null) return '—';
  if (key === 'rate') return `${value.toFixed(1)}%`;
  if (key === 'speed') return `${compact.format(Math.round(value))}/h`;
  if (key === 'reach') return `${compact.format(value)}×`;
  return compact.format(value);
}

function stats(p, sort, now) {
  const metric = metricOf(sort);
  const keys = ['replies', 'reposts', 'likes', 'views'];
  if (statLabels[metric] && !keys.includes(metric)) keys.push(metric);
  return keys.map(key => {
    const value = score(p, key, now);
    const label = `${statLabels[key]}: ${value == null ? 'unavailable' : value.toLocaleString('en', { maximumFractionDigits: 2 })}`;
    return `<button data-sort="${key}" class="stat ${key === metric ? 'selected' : ''}" title="${label} · ${sorts[key][0]}" aria-label="${label}. Sort by ${sorts[key][0]}">${icon(sorts[key][1], 16)}${statValue(key, value)}</button>`;
  }).join('');
}

function timestamp(ms, now) {
  if (ms == null) return 'Date unavailable';
  const minutes = Math.floor((now - ms) / 60000);
  const label = minutes < 1 ? 'now' : minutes < 60 ? `${minutes}m` : minutes < 1440 ? `${Math.floor(minutes / 60)}h` : date.format(ms);
  return `<time title="${new Date(ms).toLocaleString('en')}">${label}</time>`;
}

// Highlight literal local keywords only. Never interpret the post as markup.
export function highlight(text, keywords) {
  const terms = keywords?.trim().split(/\s+/).filter(Boolean);
  if (!terms?.length) return escape(text);
  const patterns = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return text.split(new RegExp(`(${patterns.join('|')})`, 'giu')).map((v, i) => i % 2 ? `<mark>${escape(v)}</mark>` : escape(v)).join('');
}

// Small totals row under the heading. Only shows what is known — totals are
// sums of the currently matched posts, not total account metrics.
export function summaryStrip(results, authors, tab) {
  if (!results.length) return '';
  const total = key => results.reduce((sum, post) => sum + (typeof post[key] === 'number' ? post[key] : 0), 0);
  const views = total('views');
  const likes = total('likes');
  const chips = [`<span class="chip-stat" title="Posts in the current results">${icon('layers-2', 13)} ${results.length} post${results.length === 1 ? '' : 's'}</span>`];
  if (views) chips.push(`<span class="chip-stat" title="Total views across these posts">${icon('chart-no-axes-column', 13)} ${compact.format(views)} views</span>`);
  if (likes) chips.push(`<span class="chip-stat" title="Total likes across these posts">${icon('heart', 13)} ${compact.format(likes)} likes</span>`);
  if (tab !== 'profile' && tab !== 'saved' && authors.length) {
    const top = authors[0];
    chips.push(`<span class="chip-stat" title="Top author by current rank">${icon('user-round', 13)} @${escape(top.best.handle)} · ${top.count} post${top.count === 1 ? '' : 's'}</span>`);
  }
  if (tab === 'profile') {
    const dates = results.map(post => post.date).filter(date => date != null);
    const latest = dates.length ? Math.max(...dates) : null;
    if (latest != null) {
      const minutes = Math.max(1, Math.floor((Date.now() - latest) / 60000));
      const label = minutes < 60 ? `${minutes}m ago` : minutes < 1440 ? `${Math.floor(minutes / 60)}h ago` : date.format(latest);
      chips.push(`<span class="chip-stat" title="Most recent post in these results">${icon('clock', 13)} Latest ${label}</span>`);
    }
  }
  return chips.join('');
}

export const postUrl = p => `https://x.com/${encodeURIComponent(p.handle)}/status/${encodeURIComponent(p.id)}`;
const profileUrl = p => `https://x.com/${encodeURIComponent(p.handle)}#sift`;
const newTab = 'target="_blank" rel="noopener noreferrer"';

export function postCard(p, by, saved, now = Date.now(), keywords = '') {
  const url = postUrl(p);
  const saveLabel = saved ? 'Remove from Saved' : 'Save in Sift';
  const media = p.images.map(src => `<img loading="lazy" referrerpolicy="no-referrer" src="${escape(src)}" alt="">`).join('');
  const author = `<a class="identity" href="${profileUrl(p)}" ${newTab} title="Open @${escape(p.handle)} in Sift">
    <div class="who">${name(p)}${p.following && !p.self ? '<small class="follows">Following</small>' : ''}</div>
    <p>@${escape(p.handle)} · ${timestamp(p.date, now)}${p.repost ? ' · Repost' : ''}${p.reply ? ' · Reply' : ''}</p>
  </a>`;
  return `<article class="card post" tabindex="-1" data-post="${escape(p.id)}">
    <div class="post-top">${avatar(p)}${author}
      <button class="icon-btn save" data-save="${escape(p.id)}" aria-pressed="${saved}" aria-label="${saveLabel}" title="${saveLabel}">${icon('bookmark', 18)}</button>
      <button class="icon-btn" data-menu="${escape(p.id)}" title="Post actions" aria-label="Post actions" aria-haspopup="dialog">${icon('ellipsis', 19)}</button>
    </div>
    <a class="post-body" href="${url}" ${newTab}>
      ${p.text ? `<p dir="auto">${highlight(p.text, keywords)}</p>` : !media && !p.video ? '<p>View post on X ↗</p>' : ''}
      ${media || p.video ? `<div class="media n${p.images.length}">${media}${p.video ? `<span>${icon('play', 16)}<b>Play on X</b></span>` : ''}</div>` : ''}
    </a>
    <div class="post-bottom"><div class="stats">${stats(p, by, now)}</div>
      <a class="external" href="${url}" ${newTab} title="Open on X" aria-label="Open original on X"><span>Open on X</span>${icon('arrow-up-right', 16)}</a>
    </div>
  </article>`;
}

export function authorCard({ best, count }, by, now) {
  const labels = metricOf(by);
  const metric = statLabels[labels] ? labels : 'views';
  const info = [size(best.followers), `${count} matching post${count === 1 ? '' : 's'}`].filter(Boolean).join(' · ');
  return `<article class="card author" tabindex="-1">
    <div class="post-top">${avatar(best)}<div class="identity">
      <div class="who">${name(best)}<span>@${escape(best.handle)}</span></div><p>${info}</p>
    </div><a class="icon-btn" href="${profileUrl(best)}" ${newTab} title="Open profile in Sift" aria-label="Open profile in Sift">${icon('arrow-up-right', 19)}</a></div>
    <a class="excerpt" href="${postUrl(best)}" ${newTab} dir="auto">${escape(best.text || 'Open best post on X ↗')}</a>
    <div class="author-summary"><span>${statValue(metric, score(best, metric, now))} ${statLabels[metric].toLowerCase()}</span>
      <button data-only="${escape(best.handle)}" class="link">View posts ${icon('arrow-right', 15)}</button>
    </div>
  </article>`;
}

export function postActions(p, isolate) {
  return `<button data-copy="${escape(p.id)}">${icon('link-2', 17)}Copy post link</button>
    <a href="${profileUrl(p)}" ${newTab}>${icon('user-round', 17)}Open profile ${icon('arrow-up-right', 14)}</a>
    ${isolate ? `<button data-only="${escape(p.handle)}">${icon('user-search', 17)}Only @${escape(p.handle)}</button>
    <button data-mute="${escape(p.handle)}">${icon('eye-off', 17)}Hide @${escape(p.handle)}</button>` : ''}`;
}

export function empty(tab, total, diagnostic = '') {
  const [glyph, label, hint] = total ? ['search-x', 'No matching posts', 'Remove a filter or load more results.']
    : tab === 'saved' ? ['bookmark', 'Nothing saved yet', 'Use the bookmark on a post to keep it in this browser.']
    : tab === 'other' ? ['search', 'Where do you want to look?', 'Open a profile or start an X search.']
    : ['inbox', 'No posts loaded yet', 'Sift reads posts as they appear. Check that you’re signed in and viewing Posts, Replies, Top or Latest on X.'];
  return `<section class="card empty">${icon(glyph, 28)}<h2>${label}</h2><p>${hint}</p>
    ${diagnostic ? `<p class="diagnostic">${escape(diagnostic)}</p>` : ''}
    ${total ? '<button data-action="reset" class="btn">Reset filters</button>' : ''}
    ${tab === 'other' ? '<button data-action="advanced" class="btn primary">Advanced search</button>' : ''}
    ${!total && tab !== 'other' && tab !== 'saved' ? '<button data-action="reload" class="btn primary">Reload X</button>' : ''}
  </section>`;
}
