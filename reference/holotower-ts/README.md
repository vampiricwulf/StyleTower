# Holotower TS reference copy

StyleTower styles the DOM that Holotower TS (the site's 4chan-X analog) builds,
so each TS release gets checked against StyleTower's hooks. This folder holds
the exact TS build that check was last done against, so the next check can be a
diff instead of a full read.

| | |
|---|---|
| Script | Holotower TS, Greasy Fork script id 560097 (MIT, "Anonymous") |
| Script page | https://greasyfork.org/en/scripts/560097-holotower-ts |
| Reviewed version | **3.0** |
| Greasy Fork version id | **2046937** |
| Published | 2026-12-24 |
| Reviewed | 2026-12-24 (StyleTower v1.0.41) |
| Previous version | 2.9, version id 2017107 (2026-11-30) |

Files:

- `Holotower TS.user.js`: byte-exact copy of the reviewed build.
- `last-review.diff`: unified diff previous -> reviewed (2.9 -> 3.0), as read.

## Checking the next release

1. Version list (version ids are the `?version=` numbers):
   `https://greasyfork.org/en/scripts/560097-holotower-ts/versions`
2. Download an exact version with a browser User-Agent (Greasy Fork rejects
   bare curl):
   `https://update.greasyfork.org/scripts/560097/<versionId>/Holotower%20TS.user.js`
   The current build is also at
   `https://update.greasyfork.org/scripts/560097/Holotower%20TS.user.js`.
3. `diff -u --strip-trailing-cr "reference/holotower-ts/Holotower TS.user.js" <new>.user.js`
4. Read every removed line, then the changed part of the injected stylesheet
   (the `let css = \`` ... `style.textContent = css;` block inside `addStyle`).
   Stylesheet and selector changes never make the changelog.
5. Grep `src/` for every class, id, localStorage key and CSS variable the diff
   touches. The known touchpoints are listed below.
6. Replace the copy here, update this table and the touchpoints.

## Touchpoints checked for 3.0

- Header: `.boardlist.fixed`/`.autohide`, `--header-height`, `.hb-toggle`
  placement (StyleTower link sits after the caret), `#thread_stats`. 2.9
  moved the caret menu's code (same markup) and adds the gallery opener
  `#ts-gallery-open` after the Tower Tunes link, on index and catalog too.
- Nav buttons: 2.9 appends `#nav-to-new` (16px, last read post) to
  `#scroll-buttons` after `#nav-to-bottom` and lowers the row's inline
  `right` by 16px (`navSiteX`, `initNavButtons`, Icons.css).
- Posting: `#upload_settings td > .url-upload / .ts-oekaki-toggle` clones
  into the quick reply (`syncTSPostingControls`), `input[name=randfn]`,
  `#upload_filename`, `.upload-filename-wrapper`.
- Posts: `.you` / `.quoting-you` / `span.own_post` and the `own_posts`
  localStorage key, `a.reply.hide-button/.show-button`, `.threadingContainer`,
  `.hidden-post`, `.iq-hidden-post`, `.inline-cloned-post`, `.inline-active`,
  `.post-hover`, `.clone-mentioned`, post menu (`.post-menu li`). 2.9 gives
  inline clones an `a.post-btn.ts-inline-post-menu-btn` that opens the live
  post's menu (`getOpenMenuPostId` reads the container's `data-inlined-id`),
  or a `.post-menu[data-ts-inline-copy-menu]` when the post is not on the page.
- Gallery (2.9): `<dialog id="ts-gallery">` via `showModal()` (top layer),
  `html.ts-gallery-open`, `--ts-gallery-button-color` (per site style; reset
  under `:root.oneechan`), `--ts-selection-bg-color` (sampled `::selection`),
  menu painted with `--ts-post-*`. Keybind `g` (`kbGallery`).
- Chrome: `#notification_container`, `#alert_div`, `.ts-oekaki-panel`,
  Tower Tunes `.side-panel`/`.music-*` (styled on the home page), TS CSS vars
  fed from the theme (`--ts-hover-color`, `--subtle-border-color`,
  `--inline-background-color`, `--reply-background-color`, `--link-hover-color`,
  `--text-color-muted`, `--error-text-color`, `--highlight-color`).
- Keybinds read from `Thread Settings` (`kbQuickReply`).
- Posting on index pages (2.9): TS now runs URL Upload, Filename Changer,
  image conversion and Copy text on board index pages too, so
  `syncTSPostingControls` finds them there as well.
- Thread Watcher (3.0, option `threadWatcher`, on by default): on load TS
  moves `watch_js` threads into `Thread Settings`.`watchedThreads`
  (`{"board/id": {board, id, readAt, title, unread, you, dead, ...}}`) and
  deletes them from `watch_js`; with the option off it moves them back.
  StyleTower hides TS's panel (`#ts-watcher`, General.css) and shows its own
  Watched panel with or without TS: it reads both lists (`tsWatched`,
  `watchedThreads`), takes TS's `unread`/`you`/`dead` for TS's threads
  (`readAt` does not advance as posts are read), opens on hover over
  `a[data-ts-watch-board]` / `a[data-board]` (`watchHover`), removes under
  TS's `ts-watcher-state` Web Lock (`tsRemove`), clicks TS's
  `[data-watch="refresh"]`, exports in `watch_js` form (`siteSetting`) and
  hands an uninstalled TS's list back to `watch_js` (`initTSReclaim`). New
  features in TS's panel must be ported to be seen. Events on `document`:
  `ts-watch-change` (TS rendered its watcher), `ts-last-read-change` (makes TS
  render). TS replaces `#watch-thread > a` with its own link
  (`data-ts-watch`), adds `.ts-watch-count` and `data-ts-watch-board` to
  header board links, shows `#watch-pinned` for boards not in the header, and
  observes the boardlist's children. Its panel `#ts-watcher` is painted with
  `--ts-post-*`.
- Outbox (3.0): file inputs get `multiple`; picking several files makes one
  draft each. New Year: `canvas#fireworks-container` (fixed, z-index 9999).
