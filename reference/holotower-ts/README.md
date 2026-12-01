# Holotower TS reference copy

StyleTower styles the DOM that Holotower TS (the site's 4chan-X analog) builds,
so each TS release gets checked against StyleTower's hooks. This folder holds
the exact TS build that check was last done against, so the next check can be a
diff instead of a full read.

| | |
|---|---|
| Script | Holotower TS, Greasy Fork script id 560097 (MIT, "Anonymous") |
| Script page | https://greasyfork.org/en/scripts/560097-holotower-ts |
| Reviewed version | **2.9** |
| Greasy Fork version id | **2017107** |
| Published | 2026-11-30 |
| Reviewed | 2026-12-01 (StyleTower v1.0.29) |
| Previous version | 2.8, version id 1980255 (2026-10-29) |

Files:

- `Holotower TS.user.js`: byte-exact copy of the reviewed build.
- `last-review.diff`: unified diff previous -> reviewed (2.8 -> 2.9), as read.

## Checking the next release

1. Version list (version ids are the `?version=` numbers):
   `https://greasyfork.org/en/scripts/560097-holotower-ts/versions`
2. Download an exact version with a browser User-Agent (Greasy Fork rejects
   bare curl):
   `https://update.greasyfork.org/scripts/560097/<versionId>/Holotower%20TS.user.js`
   The current build is also at
   `https://update.greasyfork.org/scripts/560097/Holotower%20TS.user.js`.
3. `diff -u "reference/holotower-ts/Holotower TS.user.js" <new>.user.js`
4. Read every removed line, then the changed part of the injected stylesheet
   (the `let css = \`` ... `style.textContent = css;` block inside `addStyle`).
   Stylesheet and selector changes never make the changelog.
5. Grep `src/` for every class, id, localStorage key and CSS variable the diff
   touches. The known touchpoints are listed below.
6. Replace the copy here, update this table and the touchpoints.

## Touchpoints checked for 2.9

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
