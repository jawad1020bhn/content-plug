import test from 'node:test';
import assert from 'node:assert/strict';
import { launcher, shell, modes, library, escape } from '../extension/app/templates.js';
import { advanced, searchDetails, help, popupShell } from '../extension/app/forms.js';

test('the main popup is a parameter surface: search, windows, actions, saves', () => {
  const markup = shell();
  assert.match(markup, /data-go="search"/);
  assert.match(markup, /<input[^>]*name="q"/);
  assert.match(markup, /name="mode"/);
  assert.match(markup, /data-window="all"/);
  assert.match(markup, /data-window="week"/);
  assert.match(markup, /data-window="month"/);
  assert.match(markup, /data-window="year"/);
  assert.match(markup, /name="minLikes"/);
  assert.match(markup, /data-action="save-search"/);
  assert.match(markup, /data-action="advanced"/);
  assert.match(markup, /data-action="info"/);
  assert.match(markup, /<output class="preview"/);
  assert.match(markup, /class="searches"/);
  assert.match(markup, /<header class="top">/);
  assert.match(markup, /<div class="body">/);
  // Nothing from the old post reader is rendered here.
  assert.doesNotMatch(markup, /data-post|data-quick|data-sort|data-page|\.results|authors|post-cards/);
});

test('shell on profile pages is account-anchored, with no free-text search box', () => {
  const markup = shell('someone');
  assert.match(markup, /class="account-form"/);
  assert.match(markup, /@someone/);
  assert.match(markup, /account-handle/);
  assert.doesNotMatch(markup, /name="q"/);
  assert.match(markup, /data-go="search"/);
  assert.match(markup, /Most liked from this account/);
  // Same parameters still available
  assert.match(markup, /data-window="week"/);
  assert.match(markup, /name="minLikes"/);
  assert.match(markup, /data-action="advanced"/);
});

test('shell on search/Home pages keeps the free-text query input', () => {
  const markup = shell(null);
  assert.match(markup, /name="q"/);
  assert.doesNotMatch(markup, /account-form/);
  assert.match(markup, /Most liked search parameters/);
});

test('the search box exposes a copy control and a slash keyboard hint', () => {
  const markup = shell();
  assert.match(markup, /data-action="copy-query"/);
  assert.match(markup, /hint-slash/);
  assert.match(markup, /preview-label/);
  // The query output is still a single live region.
  assert.equal((markup.match(/<output class="preview"/g) || []).length, 1);
});

test('the launcher is just a button that opens Sift', () => {
  assert.match(launcher, /class="launch-main"/);
  assert.doesNotMatch(launcher, /launch-count|launch-more|launch-options/);
  assert.doesNotMatch(launcher, /data-quick/);
});

test('saved search rows show the query in an ellipsis line', () => {
  const row = library([{ id: 'abc', name: 'My search', query: 'design since:2026-01-01' }]);
  assert.match(row, /library-query/);
  assert.match(row, /since:2026-01-01/);
  assert.match(row, /library-name/);
});

test('library rows link to run and edit saved searches', () => {
  const row = library([{ id: 'abc', name: 'My search', query: 'design since:2026-01-01' }]);
  assert.match(row, /data-run="abc"/);
  assert.match(row, /data-edit="abc"/);
  assert.match(row, /My search/);
  assert.equal(library([]), '<p class="library-hint">Use <b>Save search</b> to keep a query here.</p>');
});

test('escape escapes the four dangerous characters and quotes', () => {
  assert.equal(escape('<a href="x">&\''), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
  assert.equal(escape(null), '');
});

test('modes renders Top and Latest options with the chosen one selected', () => {
  assert.match(modes('live'), /value="live" selected/);
  assert.match(modes('top'), /value="top"/);
});

test('advanced popup seeds itself from an existing query and escapes everything', () => {
  const markup = advanced('hello <script>"quoted" from:someone min_faves:25', 'live');
  assert.match(markup, /data-go="advanced"/);
  assert.match(markup, /name="terms" value="hello &lt;script&gt;&quot;quoted&quot;"/);
  assert.doesNotMatch(markup, /<script>/);
  assert.match(markup, /value="someone"/);
  assert.match(markup, /value="25"/);
  assert.match(markup, /value="live" selected/);
});

test('saved search popup keeps the query and mode honest and escaped', () => {
  const fresh = searchDetails({ id: '', name: 'A <b> search', query: 'a b <i>', mode: 'live' }, false);
  assert.match(fresh, /data-go="save-search" data-id=""/);
  assert.doesNotMatch(fresh, /A <b>/);
  assert.match(fresh, /A &lt;b&gt;/);
  assert.match(fresh, /a b &lt;i&gt;/);
  const editing = searchDetails({ id: 'x', name: 'Old', query: 'design', mode: 'top' }, true);
  assert.match(editing, /data-go="save-search" data-id="x"/);
  assert.match(editing, /Save changes/);
  assert.match(editing, /data-action="delete-search"/);
});

test('help popup toggles on the launcher, shows shortcuts and Sift’s honesty', () => {
  const markup = help({ hideButton: true });
  assert.match(markup, /name="hideButton"[^>]*checked/);
  assert.match(markup, /Alt \+ Shift \+ S/);
  assert.match(markup, /never reads/);
});

test('popup chrome lives behind a close button for every inner popup', () => {
  assert.match(popupShell('T', '<p>body</p>'), /data-action="dismiss"/);
});
