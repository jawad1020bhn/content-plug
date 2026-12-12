import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { defaults, metricOf, parseCount, rank, rate, route, sorts } from '../extension/app/core.js';
import { acceptMetrics } from '../extension/app/timeline.js';
import { postCard } from '../extension/app/templates.js';

const now = Date.UTC(2026, 2, 12);
const post = (id, overrides) => ({
  id, name: 'Name', handle: 'user', date: now, text: '', images: [],
  likes: 0, replies: 0, reposts: 0, views: 100, ...overrides
});
const ids = (posts, filters = {}, sort = 'views') => rank(posts, { ...defaults('search'), ...filters }, sort, now).results.map(p => p.id);

test('scope separates accounts, searches and search tabs, but not tracking parameters', () => {
  const scope = path => route(new URL(path, 'https://x.com'));
  assert.equal(scope('/User_Name/').handle, 'User_Name');
  assert.equal(scope('/user/with_replies').kind, 'profile');
  assert.equal(scope('/user/status/123').kind, 'other');
  assert.equal(scope('/messages').kind, 'other');
  assert.equal(scope('/home').kind, 'home');
  assert.equal(scope('/search?q=a+b').query, 'a b');
  assert.equal(scope('/search?q=a+b&src=typed_query').key, scope('/search?q=a+b#sift').key);
  assert.notEqual(scope('/search?q=a+b').key, scope('/search?q=a+b&f=live').key);
  assert.notEqual(scope('/search?q=a').key, scope('/search?q=b').key);
});

test('counts respect locale separators, abbreviations and missing metrics', () => {
  for (const [text, count] of [['3,130 Likes. Like', 3130], ['4.7K', 4700], ['2,4 M', 2400000],
    ['1\u202f430\u202f500 views', 1430500], ['2.3B', 2300000000], ['٢٫٥ ألف', 2500], ['0 replies', 0], ['Like', null]]) {
    assert.equal(parseCount(text), count);
  }
});

test('ranking is stable and non-mutating, unknown values come last', () => {
  const posts = [post('a', { likes: 10, views: 100, replies: 1 }), post('b', { likes: 50, views: 2000, date: now-1 }), post('c', { likes: null, views: null, date: null })];
  assert.deepEqual(ids(posts), ['b','a','c']);
  assert.deepEqual(ids(posts, {}, 'likes'), ['b','a','c']);
  assert.deepEqual(ids(posts, {}, 'replies'), ['a','b','c']);
  assert.deepEqual(ids(posts, {}, 'oldest'), ['b','a','c']);
  assert.deepEqual(ids(posts, {}, 'newest'), ['a','b','c']);
  assert.deepEqual(ids(posts, {}, 'rate'), ['a','b','c']);
  assert.equal(rate(posts[0]), 11);
  assert.equal(rate(post('0', { views: 0 })), null);
  assert.deepEqual(ids(posts, {}, 'original'), ['a','b','c']);
});

test('windowed likes sorts rank only posts inside the window, best likes first', () => {
  const posts = [post('a', { likes: 100, date: now - 3 * 86400000 }),
    post('b', { likes: 500, date: now - 20 * 86400000 }),
    post('c', { likes: 900, date: now - 200 * 86400000 }),
    post('d', { likes: 800, date: null })];
  assert.deepEqual(ids(posts, {}, 'likes7'), ['a']);
  assert.deepEqual(ids(posts, {}, 'likes30'), ['b','a']);
  assert.deepEqual(ids(posts, {}, 'likes365'), ['c','b','a']);
  assert.deepEqual(ids(posts, {}, 'likes'), ['c','d','b','a']);
});

test('windowed sorts map back to the likes metric for display', () => {
  assert.equal(metricOf('likes7'), 'likes');
  assert.equal(metricOf('likes30'), 'likes');
  assert.equal(metricOf('likes365'), 'likes');
  assert.equal(metricOf('views'), 'views');
  assert.equal(metricOf('original'), 'original');
});

test('windowed sort dropdown entries exist with hints', () => {
  for (const key of ['likes', 'likes7', 'likes30', 'likes365']) {
    assert.ok(sorts[key], `missing ${key}`);
    assert.ok(sorts[key][0].length > 5, `missing label for ${key}`);
  }
  assert.match(sorts.likes30[2], /last 30 days/i);
});

test('Not following requires a confirmed false, never a missing field or self', () => {
  const posts = [post('a', { following: true }), post('b', { following: false }), post('c'), post('d', { following: false, self: true })];
  const result = rank(posts, { ...defaults('search'), audience: 'outside' }, 'views');
  assert.deepEqual(result.results, [posts[1]]);
  assert.equal(result.unknown, 1);
  assert.deepEqual(ids(posts, { audience: 'following' }), ['a']);
  assert.equal(ids(posts).length, 4);
});

test('filters combine thresholds, dates, media, keywords, authors and post flags', () => {
  const posts = [post('a', { text: 'One two', images: ['photo'], likes: 10, verified: true }),
    post('b', { text: 'One TWO', video: true, images: ['poster'], date: now - 8 * 86400000, reply: true }),
    post('c', { link: true, repost: true, text: 'one prize' }), post('d', { views: null, date: null })];
  assert.deepEqual(ids(posts, { type: 'images', minLikes: 10, minViews: 100, verified: true }), ['a']);
  assert.deepEqual(ids(posts, { type: 'videos' }), ['b']);
  assert.deepEqual(ids(posts, { type: 'links' }), ['c']);
  assert.deepEqual(ids(posts, { type: 'text' }), ['d']);
  assert.deepEqual(ids(posts, { hideReplies: true, hideReposts: true }), ['a','d']);
  assert.deepEqual(ids(posts, { include: 'oNe @user', exclude: 'promo, prize' }), ['a','b']);
  assert.deepEqual(ids(posts, { days: 7 }), ['a','c']);
  assert.deepEqual(ids(posts, { minViews: 1 }), ['a','b','c']);
});

test('page input cannot create markup or supply arbitrary fields over the bridge', () => {
  const cache = new Map();
  acceptMetrics('not json', cache);
  acceptMetrics(JSON.stringify([{ id: '1', views: '1200', likes: -1, following: 'false', html: 'test' }, { id: '../', following: true }]), cache);
  assert.deepEqual([...cache], [['1', { views: 1200 }]]);
  const html = postCard(post('1', { name: '<script>', text: '<img onerror="alert()">' }), 'views', false);
  assert(!html.includes('<img'));
  assert(!html.includes('<script>'));
  assert(html.includes('&lt;img'));
});

test('only timeline metadata crosses the bridge; fetch responses and XHR remain usable', async () => {
  const cache = new Map();
  const window = new EventTarget();
  window.addEventListener('sift:metrics', event => acceptMetrics(event.detail, cache));
  const body = { data: { result: { rest_id: '9001', core: { user_results: { result: { relationship_perspectives: { following: false } } } },
    legacy: { favorite_count: 99, full_text: 'not metadata' }, views: { count: '1250' } } } };
  const url = 'https://x.com/i/api/graphql/abc/SearchTimeline?x=1';
  const response = { ok: true, url, clone: () => ({ json: async () => body }) };
  const promise = Promise.resolve(response);
  window.fetch = () => promise;
  class XMLHttpRequest extends EventTarget {
    send() { this.dispatchEvent(new Event('loadend')); }
  }
  const script = await readFile(new URL('../extension/metrics.js', import.meta.url), 'utf8');
  runInNewContext(script, { window, XMLHttpRequest, CustomEvent });
  assert.equal(window.fetch(), promise);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(cache.get('9001'), { likes: 99, views: 1250, following: false, reply: false });
  cache.clear();
  const xhr = Object.assign(new XMLHttpRequest(), { status: 200, responseType: 'json', response: body, responseURL: 'https://x.com/i/api/graphql/abc/Other' });
  xhr.send();
  assert.equal(cache.size, 0);
  xhr.responseURL = url;
  body.data.result.core.user_results.result = { legacy: { following: true } };
  xhr.send();
  assert.equal(cache.get('9001').following, true);
  assert.equal(xhr.response, body);
});
