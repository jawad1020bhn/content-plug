import { parseCount } from './core.js';

// The page-to-content-script bridge is untrusted. Only accept the fixed numeric
// and boolean fields; a page event can never add a post, inject HTML or navigate.
export function acceptMetrics(detail, cache) {
  if (typeof detail !== 'string' || detail.length > 256000) return;
  let rows;
  try { rows = JSON.parse(detail); } catch { return; }
  if (!Array.isArray(rows)) return;
  for (const row of rows) {
    if (typeof row?.id !== 'string' || !/^\d{1,24}$/.test(row.id)) continue;
    const info = {};
    for (const k of ['likes', 'replies', 'reposts', 'views', 'bookmarks', 'followers']) {
      const n = row[k];
      if ((typeof n === 'number' || typeof n === 'string') && /^\d{1,15}$/.test(n)) info[k] = Number(n);
    }
    for (const k of ['following', 'reply']) {
      if (typeof row[k] === 'boolean') info[k] = row[k];
    }
    cache.set(row.id, info);
    if (cache.size > 2000) cache.delete(cache.keys().next().value);
  }
}

function content(node) {
  if (!node) return '';
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.tagName === 'IMG') return node.alt || '';
  if (node.tagName === 'BR') return '\n';
  return Array.from(node.childNodes, content).join('');
}

function photo(node) {
  const src = node?.poster || node?.currentSrc || node?.src;
  return /^https:\/\/(?:pbs|abs)\.twimg\.com\//i.test(src) ? src : '';
}

function nameOf(node, handle) {
  const first = node?.querySelector('a [dir="ltr"], a [dir="auto"], [dir="auto"]');
  const name = content(first || node).split('@')[0].trim();
  return name || handle;
}

function verified(node) {
  return Boolean(node?.querySelector('[data-testid="icon-verified"], [data-testid="icon-business-verified"], svg[aria-label*="verified" i]'));
}

// "Follows you" is the opposite relationship and is deliberately not used.
function followButton(article, handle) {
  const button = article.querySelector('[data-testid$="-unfollow"], [data-testid="unfollow"], [data-testid$="-follow"], [data-testid="follow"]');
  if (button) return button.getAttribute('data-testid').endsWith('unfollow');
  if (article.querySelector(`[aria-label="Follow @${handle}" i]`)) return false;
  if (article.querySelector(`[aria-label="Unfollow @${handle}" i], [aria-label="Following @${handle}" i]`)) return true;
  return null;
}

function isReply(article, body) {
  if (article.querySelector('[data-testid="replyingTo"]')) return true;
  // Fallback for a rendered reply when no structured timeline data is available.
  for (const link of article.querySelectorAll('a[href^="/"]')) {
    if (!body?.contains(link) && /^(Replying to|En réponse à|ردًا على)\s/i.test(link.parentElement.textContent.trim())) return true;
  }
  return false;
}

function count(article, controls, summary, metric, blank = 0) {
  const el = article.querySelector(controls);
  const aggregate = summary.match(new RegExp(`([\\d.,\\u202f]+[KMB]?)\\s+${metric}\\b`, 'i'))?.[1];
  const value = parseCount(el?.getAttribute('aria-label')) ?? parseCount(aggregate) ?? parseCount(el?.textContent);
  // X leaves a zero-count action button blank. A missing control is different.
  return value ?? (el && !el.textContent.trim() ? blank : null);
}

function statusLink(article) {
  const link = article.querySelector('time')?.closest('a[href*="/status/"]')
    || article.querySelector('a[href*="/status/"]');
  return link?.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/status\/(\d{1,24})(?:\/|$)/);
}

export function readPost(article, scope, self) {
  if (article.closest('[data-testid="placementTracking"]') || article.querySelector('[data-testid="promotedIndicator"], [data-testid="placementTracking"]')) return null;
  const status = statusLink(article);
  if (!status) return null;
  const [, handle, id] = status;
  const author = article.querySelector('[data-testid="User-Name"]');
  const context = article.querySelector('[data-testid="socialContext"]');
  const foreign = scope.kind === 'profile' && scope.handle.toLowerCase() !== handle.toLowerCase();
  // Other authors in threads / recommendations are not the account's posts.
  if (foreign && !context) return null;
  const repost = foreign || /reposted|retweeted|a republié|retweeté|أعاد نشر|reposteó/i.test(context?.textContent || '');
  const body = article.querySelector('[data-testid="tweetText"]');
  const language = body?.lang.toLowerCase().split('-')[0];
  const videoNode = article.querySelector('video, [data-testid="videoPlayer"], [data-testid="videoComponent"]');
  const images = new Set();
  const poster = photo(article.querySelector('video[poster]'));
  if (poster) images.add(poster);
  for (const img of article.querySelectorAll('[data-testid="tweetPhoto"] img, [data-testid="videoPlayer"] img, img[src*="pbs.twimg.com/media/"]')) {
    const src = photo(img);
    if (src) images.add(src);
  }
  const summary = article.querySelector('[role="group"][aria-label]')?.getAttribute('aria-label') || '';
  const date = Date.parse(article.querySelector('time')?.dateTime);
  return {
    id, handle, name: nameOf(author, handle), verified: verified(author),
    avatar: photo(article.querySelector('img[src*="/profile_images/"], [data-testid^="UserAvatar-"] img')),
    date: Number.isFinite(date) ? date : null,
    language: /^[a-z]{2,3}$/.test(language) && language !== 'und' ? language : '',
    text: content(body).trim().slice(0, 10000),
    images: [...images].slice(0, 4), video: Boolean(videoNode),
    link: Boolean(body?.querySelector('a[href^="https://t.co/"], a[target="_blank"]') || article.querySelector('[data-testid="card.wrapper"]')),
    reply: isReply(article, body),
    repost, self: self === handle.toLowerCase(), following: followButton(article, handle),
    bookmarks: count(article, '[data-testid="bookmark"], [data-testid="removeBookmark"]', summary, 'bookmarks?', null),
    likes: count(article, '[data-testid="like"], [data-testid="unlike"]', summary, 'likes?'),
    replies: count(article, '[data-testid="reply"]', summary, 'repl(?:y|ies)'),
    reposts: count(article, '[data-testid="retweet"], [data-testid="unretweet"]', summary, '(?:reposts?|retweets?)'),
    views: count(article, 'a[href*="/analytics"], [data-testid="analytics"]', summary, 'views?', null)
  };
}

export function profileInfo(root, handle, posts) {
  const name = root.querySelector('[data-testid="UserName"]');
  let sample;
  for (const post of posts) {
    if (post.handle.toLowerCase() === handle.toLowerCase()) { sample = post; break; }
  }
  const avatar = root.querySelector(`a[href="/${handle}/photo" i] img, [data-testid="UserAvatar-Container-${handle}" i] img`);
  const followers = root.querySelector(`a[href="/${handle}/verified_followers" i], a[href="/${handle}/followers" i]`);
  return {
    handle, name: name ? nameOf(name, handle) : sample?.name || handle,
    verified: verified(name) || sample?.verified,
    avatar: photo(avatar) || sample?.avatar,
    banner: photo(root.querySelector('img[src*="/profile_banners/"]')),
    followers: parseCount(followers?.textContent)
  };
}
