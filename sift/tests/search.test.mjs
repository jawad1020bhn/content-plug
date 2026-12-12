import test from 'node:test';
import assert from 'node:assert/strict';
import { isHandle, route } from '../extension/app/core.js';
import { buildQuery, unpackQuery, searchURL, languageName, windows, windowedLikes } from '../extension/app/search.js';

test('advanced search creates a readable X query and can edit it without duplicated fields', () => {
  const fields = { terms: 'accessible apps', phrase: 'dark mode', omit: 'contest, -promo',
    from: '@someone', language: 'fr', since: '2026-01-01', until: '2026-04-01',
    likes: '25', replies: '5', reposts: '30', media: 'videos', noReplies: true, noReposts: true };
  const query = 'accessible apps "dark mode" -contest -promo from:someone lang:fr since:2026-01-01 until:2026-04-01 min_faves:25 min_replies:5 min_retweets:30 filter:videos -filter:replies -filter:retweets';
  assert.equal(buildQuery(fields), query);
  assert.equal(buildQuery(unpackQuery(query)), query);
  const complex = '(design OR typography) "how to" -filter:links';
  assert.equal(buildQuery(unpackQuery(complex)), complex);
  assert.throws(() => buildQuery({ from: '@name OR other' }), /handle/);
  assert.throws(() => buildQuery({ since: '2026-12-04', until: '2026-12-04' }), /after/);
});

test('search URL encodes the query safely, uses X source, carries no local params', () => {
  const query = 'قهوة #food & tea ?q=raw+text';
  const url = searchURL(query, 'live');
  assert.equal(url.origin, 'https://x.com');
  assert.deepEqual([...url.searchParams], [['q', query], ['f', 'live']]);
  assert.equal(url.hash, '');
  assert.equal(route(url).mode, 'live');
  assert.equal(route(url).restricted, false);
  const top = searchURL(query, 'top');
  assert.equal(top.searchParams.has('f'), false);
  assert.equal(route(top).mode, 'top');
  top.searchParams.set('pf', 'on');
  assert.equal(route(top).restricted, true);
});

test('scope separates accounts, searches and other pages', () => {
  const scope = path => route(new URL(path, 'https://x.com'));
  assert.equal(scope('/home').kind, 'home');
  assert.equal(scope('/User_Name/').handle, 'User_Name');
  assert.equal(scope('/user/with_replies').kind, 'profile');
  assert.equal(scope('/user/status/123').kind, 'other');
  assert.equal(scope('/messages').kind, 'other');
  assert.equal(scope('/search?q=a+b').query, 'a b');
  assert.equal(scope('/search?q=a+b&src=typed_query').key, scope('/search?q=a+b').key);
  assert.notEqual(scope('/search?q=a+b').key, scope('/search?q=a+b&f=live').key);
  assert.notEqual(scope('/search?q=a').key, scope('/search?q=b').key);
});

test('handles are validated, including reserved names and the length cap', () => {
  assert.equal(isHandle('someone'), true);
  assert.equal(isHandle('a'), true);
  assert.equal(isHandle('not-a-valid-handle!'), false);
  assert.equal(isHandle('a'.repeat(16)), false);
  assert.equal(isHandle('home'), false);
  assert.equal(isHandle('search'), false);
});

test('windowed likes composes a date window and min likes on top of X’s own operators', () => {
  const floor = days => new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  assert.equal(windowedLikes('design', 'all', 0), 'design');
  assert.equal(windowedLikes('design', 'week', 0), `design since:${floor(7)}`);
  assert.equal(windowedLikes('design', 'month', 10), `design since:${floor(30)} min_faves:10`);
  assert.equal(windowedLikes('design', 'year', '0'), `design since:${floor(365)}`);
  assert.equal(windowedLikes('design', 'week', '12.9'), `design since:${floor(7)} min_faves:12`);
});

test('windowed likes does not duplicate operators the query already carries', () => {
  const query = 'design since:2020-01-01 min_faves:50';
  const composed = windowedLikes(query, 'week', 5);
  assert.equal(composed.match(/since:/g).length, 1);
  assert.equal(composed.match(/min_faves:/g).length, 1);
  assert.match(composed, /^design since:2020-01-01/);
});

test('windowed likes keeps an empty query honest for window-only searches', () => {
  assert.equal(windowedLikes('', 'all', 0), '');
  assert.match(windowedLikes('', 'week', 0), /^since:\d{4}-\d\d-\d\d$/);
  assert.match(windowedLikes('', 'all', 5), /^min_faves:5$/);
});

test('language helpers and preset metadata stay stable', () => {
  assert.equal(languageName('en'), 'English');
  assert.equal(languageName('ar'), 'Arabic');
  assert.equal(languageName('nonsense'), 'Unknown');
  assert.deepEqual(windows.map(([, label]) => label), ['All time', 'This week', 'This month', 'This year']);
});
