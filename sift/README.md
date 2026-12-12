# Sift for X · 2.4

A standalone Manifest V3 add-on for desktop Chrome. It is a control surface over X, never a replacement for it: one floating popup holds the search, window and parameters; the results are X's own, ranked and shown on X. Sift never reads, hides, edits or caches posts.

## Install or update

- **Updating an unpacked installation?** Extract [Sift-for-X.zip](Sift-for-X.zip) over the **same folder** you originally loaded. Keep the existing installation: removing it clears its data. In `chrome://extensions`, click **Reload** on Sift. V2.x preferences (theme, saved searches) keep their local storage keys.
- **New installation:** extract the ZIP into a folder you can leave in place. In `chrome://extensions`, turn on **Developer mode** and choose **Load unpacked**. Select the folder containing `manifest.json` (or `sift/extension/` in a checkout).

## What Sift does — and what it doesn't

Sift builds X's own search and sends it to X. X decides what ranks, what filters apply and what the results look like — Sift never re-renders posts, never injects into X's timeline, never hides posts, and never fetches or stores the results.

The popup adapts to the X page you are on — each page type has its own surface:

- **Search / Home pages** — the free-text surface. Type a query, pick **Top** or **Latest**, then **Most liked** (all time, this week, this month, this year, or any likes floor). The exact query that will run is shown in a live query bar — with a copy-to-clipboard control — before you send it.
- **Account pages** — the account-anchored surface, with no free-text box. The account `@handle` is shown instead (with an avatar chip and "Posts from this account on X" sub-label); **Most liked** becomes "Most liked from this account" (time window + minimum likes) and composes `from:<handle>` plus the window/min-likes parameters. **Advanced** and **Save search** compose on that same anchor — Advanced seeds the from-operator with the account, and Save stores the anchored query.

Everything common to both surfaces:
- **Advanced search** — the popup-builder with X's own operators: exact phrase, excluded words, `from:`, language, since/until dates, minimum likes/reposts/replies, media, `no replies`/`no reposts`. On an account page the from-operator is the page's account; on other pages it is as you type.
- **Saved searches** — keeps this query and X source in this browser profile, shown as a name + query row that you can run or edit. Running one again loads fresh results from X; nothing is cached.
- The **launcher button** appears on X profile, search and Home pages. **Alt+Shift+S** or the toolbar action opens or closes Sift. Clicking outside the popup (or **Esc**) closes it, **/** focuses the search box (on search/Home pages) and the query bar can be copied with a single click.

## What Sift doesn't do

- It never shows or ranks posts itself. It has no post list, no stats, no summary and no saved posts — X is the one place posts live.
- It never edits, hides, or moves X's timeline. It never posts, likes, follows, or acts on your behalf.
- It never makes its own API calls or reads feed data beyond the URL pattern of the current X page (launcher visibility only).

## Keyboard

`/` focuses the query box (search / Home pages) · `Esc` closes the current popup · `Alt+Shift+S` toggles Sift · click outside the popup to close it · `Enter` runs the query.

## Data

The only Chrome API permission is `storage`. Sift stores the theme toggle, the "hide launcher" preference and saved searches (query + source, nothing else) locally. Nothing is sent anywhere. Sift never reads posts, accounts or relationships.
