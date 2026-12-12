// MAIN world, no extension privileges. X's post DOM often doesn't say whether
// the viewer follows the author. Read just that bit, reply status and numeric
// post and follower counts from *existing* timeline responses. Never issue
// requests, read request headers or pass bodies, text, account IDs or URLs.
(() => {
  const timeline = /^https:\/\/(?:(?:api|www|mobile)\.)?(?:x|twitter)\.com\/(?:i\/api\/)?graphql\/[\w-]+\/(?:SearchTimeline|HomeTimeline|HomeLatestTimeline|UserTweets|UserTweetsAndReplies)(?:\?|$)/;

  function publish(data) {
    const rows = [];
    const stack = [data?.data];
    while (stack.length) {
      const node = stack.pop();
      if (!node || typeof node !== 'object') continue;
      const user = node.core?.user_results?.result;
      const t = node.legacy;
      if (user && t && node.rest_id) {
        const following = user.relationship_perspectives?.following ?? user.legacy?.following ?? user.following;
        rows.push({
          id: node.rest_id,
          following: typeof following === 'boolean' ? following : null,
          reply: Boolean(t.in_reply_to_status_id_str || t.in_reply_to_user_id_str),
          followers: user.legacy?.followers_count ?? user.followers_count ?? user.stats?.followers_count,
          bookmarks: t.bookmark_count,
          likes: t.favorite_count,
          replies: t.reply_count,
          reposts: t.retweet_count,
          views: node.views?.count
        });
      }
      // Includes original tweets inside reposts and visibility wrappers.
      for (const child of Object.values(node)) {
        if (child && typeof child === 'object') stack.push(child);
      }
    }
    if (rows.length) window.dispatchEvent(new CustomEvent('sift:metrics', { detail: JSON.stringify(rows) }));
  }

  function readXHR() {
    try {
      if (this.status !== 200 || !timeline.test(this.responseURL)) return;
      publish(this.responseType === 'json' ? this.response : JSON.parse(this.responseText));
    } catch { /* Non-JSON or unavailable: use the visible post instead. */ }
  }
  const send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (...args) {
    this.addEventListener('loadend', readXHR, { once: true });
    return Reflect.apply(send, this, args);
  };

  const fetch = window.fetch;
  window.fetch = function (...args) {
    const request = Reflect.apply(fetch, this, args);
    request.then(response => {
      if (response.ok && timeline.test(response.url)) return response.clone().json().then(publish);
    }).catch(() => {}); // Failures in our copy must not change X's own promise.
    return request;
  };
})();
