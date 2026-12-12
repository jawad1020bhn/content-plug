import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, rank, route, score } from '../extension/app/core.js';
import { buildQuery, quickOptions, quickViews, searchURL, unpackQuery } from '../extension/app/search.js';
import { chips, filterTags } from '../extension/app/forms.js';
import { highlight } from '../extension/app/templates.js';
import { acceptMetrics } from '../extension/app/timeline.js';

const now = Date.UTC(2026, 7, 15);
const hour = 3600000;
const post = (id, handle, extra) => ({
  id, handle, name: handle, text: '', date: now - 2 * hour, images: [],
  views: 200, likes: 2, replies: 3, reposts: 4, ...extra
});
const data = [
  post('1', 'mira', { language: 'en', bookmarks: 12, following: false, followers: 100 }),
  post('2', 'alex', { language: 'en', bookmarks: 2, following: true, followers: 40000, views: 800, date: now - 48 * hour }),
  post('3', 'Mira', { language: 'ar', following: false, followers: 100, views: 300, date: now - hour / 4 }),
  post('4', 'ken', { views: 1000, followers: 0 }),
  post('5', 'eli', { following: false, repost: true })
];
const search = (filters = {}, by = 'views') => rank(data, { ...defaults('search'), ...filters }, by, now);
const ids = result => result.results.map(p => p.id);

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

test('search navigation safely encodes query text, uses X source, keeps local filters private', () => {
  const query = 'قهوة #food & tea ?q=raw+text';
  const url = searchURL(query, 'live', 'saved-id');
  assert.equal(url.origin, 'https://x.com');
  assert.deepEqual([...url.searchParams], [['q', query], ['f', 'live']]);
  assert.equal(url.hash, '#sift/saved-id');
  assert.equal(route(url).mode, 'live');
  assert.equal(route(url).restricted, false);
  const top = searchURL(query, 'top');
  assert.equal(top.searchParams.has('f'), false);
  assert.equal(route(top).mode, 'top');
  top.searchParams.set('pf', 'on');
  assert.equal(route(top).restricted, true);
});

test('views per hour floors age at one hour and reach never divides by zero', () => {
  assert.equal(score(data[0], 'speed', now), 100);
  assert.equal(score(data[2], 'speed', now), 300);
  assert.equal(score(data[3], 'reach', now), null);
  assert.equal(score(data[4], 'reach', now), null);
  assert.equal(score({ views: null, followers: 2 }, 'reach', now), null);
  assert.deepEqual(ids(search({}, 'reach')), ['3','1','2','4','5']);
  assert.deepEqual(ids(search({}, 'bookmarks')), ['1','2','3','4','5']);
});

test('group after sorting, choosing the winning post separately for every sort', () => {
  const result = search({ unique: true });
  assert.deepEqual(ids(result), ['4','2','3','5']);
  assert.deepEqual(result.authors[2], { best: data[2], count: 2 });
  assert.deepEqual(ids(search({ unique: true }, 'bookmarks')), ['1','2','4','5']);
  assert.deepEqual(ids(search({ author: '@MIRA' })), ['3','1']);
  assert.deepEqual(ids(search({ muted: ['mira'] })), ['4','2','5']);
  assert.equal(search({ language: 'en' }).authors[1].count, 1);
});

test('audience counters reflect the other filters; unknowns stay out of strict results', () => {
  const result = search({ hideReposts: true, audience: 'outside', unique: true });
  assert.deepEqual(result.audience, { all: 4, outside: 2, following: 1 });
  assert.equal(result.unknown, 1);
  assert.deepEqual(ids(result), ['3']);
  assert.equal(search({ maxFollowers: 500 }).missingFollowers, 1);
  assert.deepEqual(ids(search({ maxFollowers: 500, language: 'ar' })), ['3']);
});

test('minimum engagement filters exclude missing values, including unavailable bookmarks', () => {
  assert.deepEqual(ids(search({ minBookmarks: 1, minReplies: 3, minReposts: 4 })), ['2','1']);
  assert.deepEqual(ids(search({ minRate: 4.5 })), ['1','5']);
  assert.deepEqual(ids(search({ minReplies: 4 })), []);
  assert.deepEqual(ids(search({ minReposts: 5 })), []);
});

test('quick views retain keyword and mute preferences without accumulating stale thresholds', () => {
  const baseline = { ...defaults('search'), minLikes: 100, exclude: 'spam', muted: ['ken'] };
  const run = view => {
    const { filters, by } = quickOptions(view, 'search', baseline);
    assert.equal(filters.exclude, 'spam');
    return ids(search(filters, by));
  };
  assert.deepEqual(run(quickViews.rising), ['3','1','5']);
  assert.deepEqual(run(quickViews.newVoices), ['3']);
  assert.deepEqual(run(quickViews.gems), ['3']);
  assert.equal(baseline.minLikes, 100);
});

test('local keywords and filter chips escape markup and regular expression syntax', () => {
  assert.equal(highlight('<svg> C++ [a]', 'c++ [a]'), '&lt;svg&gt; <mark>C++</mark> <mark>[a]</mark>');
  const row = chips(filterTags({ ...defaults('search'), include: '"><script>', muted: ['test'], minRate: 5 }));
  assert(!row.includes('<script>'));
  assert.match(row, /data-clear="@test"/);
  assert.match(row, /data-clear="minRate"/);
});

test('only validated counts cross from the page into follower and bookmark filters', () => {
  const cache = new Map();
  acceptMetrics(JSON.stringify([{ id: '1', followers: '123', bookmarks: 0, secret: 'drop' },
    { id: '2', followers: -1, bookmarks: '3K' }]), cache);
  assert.deepEqual(cache.get('1'), { followers: 123, bookmarks: 0 });
  assert.deepEqual(cache.get('2'), {});
});
