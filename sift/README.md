# Sift for X · 2.2

A standalone Manifest V3 add-on for desktop Chrome. It is a control surface over X, never a replacement for it: one floating popup holds the search, window and parameters; the results are X's own, ranked and shown on X. Sift never reads, hides, edits or caches posts.

## Install or update

- **Updating an unpacked installation?** Extract [Sift-for-X.zip](Sift-for-X.zip) over the **same folder** you originally loaded. Keep the existing installation: removing it clears its data. In `chrome://extensions`, click **Reload** on Sift. V2.x preferences (theme, saved searches) keep their local storage keys.
- **New installation:** extract the ZIP into a folder you can leave in place. In `chrome://extensions`, turn on **Developer mode** and choose **Load unpacked**. Select the folder containing `manifest.json` (or `sift/extension/` in a checkout).

## What Sift does — and what it doesn't

Sift builds X's own search and sends it to X. X decides what ranks, what filters apply and what the results look like — Sift never re-renders posts, never injects into X's timeline, never hides posts, and never fetches or stores the results.

- **Search X** — the top bar sends the query to X. Pick **Top** or **Latest**. **Most liked** wraps the query in a time window and a minimum likes floor: all time, this week (7 days), this month (30 days), this year (12 months), plus any likes threshold — exactly the parameters X offers for ranking by likes. X ranks the results; Sift never sorts them itself.
- **Advanced search** — the popup-builder with X's own operators: exact phrase, excluded words, `from:`, language, since/until dates, minimum likes/reposts/replies, media, `no replies`/`no reposts`. The query preview is the exact X query that will run.
- **Saved searches** — keeps this query and X source in this browser profile. Running one again loads fresh results from X; nothing is cached.
- The **launcher button** appears on X profile, search and Home pages. **Alt+Shift+S** or the toolbar action opens or closes Sift. `/` focuses the search box; `Esc` closes the current popup.

## What Sift doesn't do

- It never shows or ranks posts itself. It has no post list, no stats, no summary and no saved posts — X is the one place posts live.
- It never edits, hides, or moves X's timeline. It never posts, likes, follows, or acts on your behalf.
- It never makes its own API calls or reads feed data beyond the URL pattern of the current X page (launcher visibility only).

## Keyboard

`/` focuses the search box · `Esc` closes the current popup · `Alt+Shift+S` toggles Sift · click outside the popup to close it.

## Data

The only Chrome API permission is `storage`. Sift stores the theme toggle, the "hide launcher" preference and saved searches (query + source, nothing else) locally. Nothing is sent anywhere. Sift never reads posts, accounts or relationships.
