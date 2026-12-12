# Sift for X · 2.1

A standalone Manifest V3 add-on for desktop Chrome. It opens as a floating panel over the original X page — it never replaces the feed — and runs no build, API key, subscription or server.

## Install or update

- **Updating an unpacked installation?** Extract [Sift-for-X.zip](Sift-for-X.zip) over the **same folder** you originally loaded. Keep the existing installation: removing it clears its data. In `chrome://extensions`, click **Reload** on Sift. Reload X tabs, too. V1 bookmarks and preferences use the same local storage keys.
- **New installation:** extract the ZIP into a folder you can leave in place. In `chrome://extensions`, turn on **Developer mode** and choose **Load unpacked**. Select the folder containing `manifest.json` (or `sift/extension/` in a checkout). Reload open X tabs.

Sift opens as a side panel over the original X page — the page stays visible and interactive — from the floating button on an X profile, search or Home, the extension toolbar action, or **Alt+Shift+S**. On a search page, the arrow next to the post count also opens shortcuts directly from X. **Esc** closes the current drawer, then the panel. The original timeline, search results and X chrome are never replaced and never hidden — Sift ranks what X renders, on the side.

## Search X vs. filter loaded posts

**The top search bar sends a query to X.** Choose Top or Latest and press Enter or the arrow. **Advanced** lets you compose exact phrases, excluded terms, a `from:` account, language, start and exclusive end dates, media, minimum likes/reposts/replies and reply/repost exclusions. Check the query preview before submitting. X decides which operators and results are available.

**Filters in the reader run locally.** Type in **Find in results** to match all words in the text, name or handle. Choose language, post type, age, verified status, a specific account, maximum followers, minimum counts or engagement rate. **Hide & mute** excludes replies, reposts and comma-separated phrases. Remove individual filter chips, clear them all, or reset to defaults. Profiles hide reposts by default.

- **Not following** includes only authors confirmed as not followed by you. **Following** works the other way. Both exclude your own posts and unknown relationships. The counts next to these filters reflect other filters, before applying one post per author. Reload X after changing who you follow.
- **Authors** groups matches by handle, in order of the best post for the chosen sort. Select **View posts** to focus on one account. **One post per author** keeps only each account's highest-ranked result in the posts view.
- **Save search** keeps the query, Top/Latest source, filters and sort locally. Choose its name in the navigation drawer to reopen it. Use **…** to rename or delete it. A saved search stores the criteria, not a copy of its results.
- **Load more** scrolls X behind the reader for up to eight screens. **Stop** cancels it. Sift ranks up to 1,000 distinct posts rendered in the current timeline, not a complete archive. Scroll X manually and reopen Sift if you prefer.

### Quick views and ranking

Quick views are one click and replace other filters but keep keywords and mutes. All sorts below are available on search, home and profile pages.

| Quick view | What it does |
| --- | --- |
| Rising now | Last 24 hours by average views per hour. Age is floored at one hour. |
| New voices | One most-viewed post per author you don’t follow, excluding reposts. |
| Hidden gems | One result per account with at most 10,000 followers, ranked by views divided by followers. This is a ratio, not a unique viewer count. |

| Sort | What it does |
| --- | --- |
| Most liked · all time | Likes, no time limit |
| Most liked this week | Likes within the last 7 days |
| Most liked this month | Likes within the last 30 days |
| Most liked this year | Likes within the last 12 months |
| Most viewed / reposted / replies / bookmarked / engagement rate | The same metric, all time |
| Views per hour / reach ratio / newest / oldest / original order | The remaining ranking modes |

The summary strip under the heading shows total posts, views and likes for the current results (plus the top author on search and home, or the latest post on an account page). Totals are sums of the currently matched posts, not of the whole account.

These shortcuts replace other filters but retain keyword and mute preferences. Select the active shortcut again to return to your previous settings. You can also sort by likes, views, replies, reposts, X bookmark count, age, original order or engagement rate: `(likes + replies + reposts) / views` as a percentage. Missing metrics display as a dash, sort last and do not satisfy a numeric threshold. Counts may be rounded.

## Reading and controls

- Choose feed, compact or grid layout. Navigation and filters live in drawers inside the panel, on every screen size.
- Click a post metric to rank by it. Use **…** to copy a post link, open a profile, show only that author or hide them in Sift. None of these actions mute or follow anyone on X.
- Click a post for the original on X, including media, replies and full text. The bookmark button saves a **local** snapshot, separate from X bookmarks. Undo is available after removal.
- `/` focuses search; `J` / `K` move between cards; `S` saves or removes the focused post. `?` opens Help & settings, including the option to hide the launcher.

## When nothing loads yet

The empty state names the route Sift could read, the number of articles on the page and how many it managed to read (for example `X search: "query" · 0 articles on the page · 0 read`). It also offers **Reload X** when no posts are loaded — the most common cause is an X timeline that didn't finish rendering, not a bug in Sift. Empty results that have loaded are a different case: they show **Reset filters** and include the same totals only when some posts were read.

## Data and permissions

The only Chrome API permission is `storage`. Site access is limited to the X/Twitter pages listed in the manifest. Sift reads rendered posts and observes matching timeline responses **already requested by X** for numeric counts, reply status and follow flags. It doesn't read credentials, make its own API calls, post, like or follow. Images load from X's image hosts. X can change its markup or omit fields, especially when signed out.

Preferences (including muted words and hidden handles), explicitly saved searches and bookmarked snapshots (including text, author, metrics and media URLs, not image files) are in `chrome.storage.local`. They're shared by accounts using the same Chrome profile. No analytics or cloud sync. Local search terms and a focused author are temporary unless you explicitly save a search. Removing the extension clears its storage.

## Development

Use Node 22+ to run `node --test sift/tests/*.test.mjs` from the repository root. To package, zip the **contents** of `sift/extension/` with `manifest.json` at archive root. Reload the extension and X tabs after changes. Bundled Geist and Lucide licensing is in `extension/app/Geist.LICENSE` and `extension/app/Lucide.LICENSE`.
