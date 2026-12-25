### v1.0.41
*2026-12-24*

- **Holotower TS 3.0 support**: TS's new Thread Watcher moves your watched threads out of the site's list into its own settings, which left the Watched panel, Purge 404s, Auto-Purge and exports with nothing to work on. They now read and update TS's list
- **One watcher, with or without TS**: the Watched panel stands in for both TS's Thread Watcher panel and the site's hover menu, and looks and works the same whether or not TS is running
  - Hover a board link in the header for that board's threads, or click the eye button for every board
  - Drag it by its title bar and it stays open until you close it
  - Refresh and close buttons; Purge 404s removes only the threads listed
  - With TS, unread counts come from TS, and gone threads link to the archive at your last read post
- **Replies to (You) are red** in the Watched panel and on the eye button, with the number of replies in the badge's tooltip
- **Auto-Purge 404 Threads** with TS: removes a thread as soon as TS finds it gone, without extra requests
- **Watch Thread on Reply** adds the thread to TS's list right away
- If TS is uninstalled, the watch list it kept goes back to the site's watcher
- Fixed the Watched panel closing when you remove the thread you are on
- Tests: both watch lists, hover, drag, refresh, replies to (You), purging through TS and the hand-back (313 tests)

### v1.0.40
*2026-12-02*

- **Watched panel shows what's new**: each watched thread lists its subject (or the start of its first post), an "N new" badge, its reply count and how long ago it was last posted in; threads with new posts come first, and a thread that is gone shows struck through with 404 (still named)
  - Counts match the site's watcher: posts newer than the last time you saw the thread. The panel checks the threads when it opens (a few at a time, each at most every 30 seconds); the list is up at once and fills in
  - Rows keep their order and update in place while the panel is open, so nothing moves under the pointer; the panel grows leftward from the button and stays in the window
  - The eye button shows **+N** in the link color when there are new posts: the panel's own counts right after a check, the site's watcher's otherwise. A board-watched board's new-thread count is not mistaken for posts, and a thread unwatched from the panel stops counting at once (the site keeps counting it until a reload)
- **Purge 404s**: a button in the panel removes every watched thread that is gone
- **Auto-Purge 404 Threads** (new option, Off by default): When Found removes gone threads as soon as the panel finds them; In the Background also checks the watched threads every 10 minutes while a Holotower page is visible (one tab checks for all) and says how many it removed
  - The site's watcher puts a thread back when an open page shows it, so a page left on the dead thread keeps it (its 404 badge says enough), and a thread put back after a purge goes again without another notice
- Tests: counts, titles, 404s, ordering, the button total, purge, both auto-purge modes and the re-add case (297 tests)

### v1.0.39
*2026-12-02*

- **Decode Base64** (new integration, on by default): Base64 text in posts shows decoded, tinted and underlined in the link color. Click it (or focus it and press Enter) to switch between the decoded text and the original. Based on a community decoder script, reworked:
  - Nothing is lost: only the side on screen is in the page, so TS's Copy text and reply notifications get what you see, and turning the option off puts every original back
  - Few false positives: a token must be clean Base64 that decodes to readable text. Keysmash, hashes, digit runs and stretched words ("cuuuuute") stay as typed, and links, URLs, domain paths and addresses are never touched. A sweep of saved Holotower threads decoded nothing by mistake
  - Short Japanese (ぺこ, 草草), emoji sequences, joiners and combining-mark scripts decode
  - Layered encodings unwrap (the tooltip says how many layers). Links in the decoded text become clickable, ending at CJK punctuation and keeping balanced parentheses; decoded markup stays text
  - Clicking to select (double-click, drag, shift or modifier clicks) does not toggle; hover previews and inline quotes toggle too
  - New posts and bodies TS refills are decoded through the existing page observer, in one pass that stays linear on long posts
- Tests: decoding, toggling, false-positive classes, Unicode cases, link endings, live on/off and later posts (283 tests)

### v1.0.38
*2026-12-02*

- **Settings safety fixes** from an audit of every migration, export, import and restore path:
  - Discard in the options panel could lose mascot edits: the one-time mascot Scale conversion re-ran during the live preview and could store the panel's unsaved mascot list. It now works only on the saved list, and not while the panel is open
  - An update that changes the number of default themes now moves the Dark Theme and Light Theme slots (System Theming) and NSFW Theme along with Selected Theme, so a slot set to a custom theme keeps it
  - Exports from v1.0.0-1.0.7 keep Animated GIF Thumbnails on import (as Replace Thumbnails, GIF only), and the load that converts that setting exports the converted values
  - The Scroll Markers conversion keeps the old checkboxes until the new value is stored, so a full or blocked storage cannot drop the choice
  - Export rebuilds the file when clicked, so changes from the navigation button editor, a theme import or Restore since the panel opened are included
  - Saved Holotower values (name, email, password and the rest) export exactly as the site stores them; a name like `007` or a password like `true` used to come back changed. Older exports still import
- **StyleChan v1.10 imports**: its per-mascot layer and catalog flags map to Mascots Overlap Posts and Hide Mascots in Catalog (a mascot above the posts puts them above; one shown in the catalog shows them)
- Tests: a regression test per fix, each failing on the previous code (265 tests)

### v1.0.37
*2026-12-02*

- **Scroll Markers is one dropdown**: Clear Scroll Markers and Scroll Markers on Sidebar became a single Scroll Markers option with Window Edge (TS's own spot), Clear of Scrollbar (default: 16px in when the scrollbar floats over the page) and On Sidebar (along a Right or Left sidebar's inner edge; elsewhere as Clear of Scrollbar)
  - Saved checkboxes carry over once (Sidebar on → On Sidebar, Clear off → Window Edge), and importing a v1.0.35-36 export maps them the same way
- Tests: the dropdown, the one-time conversion, a saved value winning over stale checkboxes, and old exports (256 tests)

### v1.0.36
*2026-12-02*

- **Watched threads are reachable**: the site's watcher list (hover the board link in the header) showed as a see-through block in the page flow because StyleTower turns off the site stylesheet; it is now a themed dropdown under the link, with a hover bridge so it stays open on the way down, and says "No watched threads" when empty
- **Watched button** in the header: an eye with a count of watched threads opens a panel listing them by board, each linked, with × to stop watching; it follows changes from the thread menu and from other tabs
- **Scroll markers fit the window**: TS's markers were mapped over the full window height, so the first sat under the fixed header and the last ran off the bottom; they now fill the space between the header and 4px above the bottom
- **Magnify Scroll Markers** (new option, on by default): the markers grow like a dock as the mouse approaches, the nearest the most, so they are easier to see and click. It reads no layout while the mouse moves and grows them with transforms
- **Scroll Markers on Sidebar** (new option, off by default): with a Right or Left sidebar, the markers sit along the sidebar's inner edge, away from the scrollbar, and grow into the sidebar
- Tests: watcher dropdown and Watched button, marker padding, the sidebar option and its sidebar conditions, magnification near, gradual, far and off (250 tests)

### v1.0.35
*2026-12-02*

- **Clear Scroll Markers** (new option, on by default): with overlay scrollbars (Windows 11 and macOS, where the scrollbar floats over the page and widens under the mouse), Holotower TS's scrollbar markers sat half off the window's edge, right where the scrollbar opens, so they could not be clicked. They now sit 16px in from the edge. StyleTower checks for overlay scrollbars, so with a classic scrollbar nothing changes
- **The default navigation buttons stay off the markers**: with StyleTower's icons, TS's last-read button is 32px wide and the row grows left, so TS's 16px shift toward the edge only pushed it onto the markers. The default row keeps the site's 20px, or 36px when Clear Scroll Markers has moved the markers in; a saved position is unaffected
- **Top banner links are pills too**: Return and Go to bottom above the thread match the footer's pills
- **Footer pills**: a faint link-colored outline that shows even when the theme's border color matches the reply color, and TS's thread stats are centered on the pill row
- Tests: Clear Scroll Markers on and off, overlay against classic scrollbars, the default row with and without TS; the banner pills, the outline and the stats (235 tests)

### v1.0.34
*2026-12-02*

- **Thread footer as pill buttons**: Return, Go to top, Catalog, Update and the Auto Scroll and Auto checkboxes are now rounded, themed pills in one evenly spaced row that wraps cleanly, with the update countdown after them
  - The site now brackets its Catalog link itself, so StyleTower's own brackets made it `[[Catalog]]`; the footer drops all brackets and parentheses instead (the header's Catalog link keeps its brackets)
  - Each checkbox shares a pill with its label, so the whole pill toggles it
  - Links TS adds later (Thread New Posts) and an updater the site rebuilds become pills too; the countdown ticking does not trigger the pass
- Tests: the footer's pills, labels, later additions, rebuilt updater and countdown (226 tests)

### v1.0.33
*2026-12-02*

- **New navigation button icons**: ↑ and ↓ are now jump-to-edge marks, an arrow onto a bar (⤒ ⤓), and TS's last-read button is a "new" pill, the meaning of TS's own image. The arrow onto a bar it had before read as "jump to the end", the same job as ↓
  - The pill's letters are cut out of it, so the page shows through them on any theme
- Tests: the edge bar on the arrow icon and the "new" pill's text and cut-out (220 tests)

### v1.0.32
*2026-11-30*

- **Navigation buttons are placed by their center**: Horizontal and Vertical are now the distances from the window's right and bottom edges to the middle of the row, so changing Spacing or Scale, or TS adding its last-read button, grows the row evenly on both sides instead of only to the left of its right corner
  - A position saved before this moves once to the center of the two-arrow row it described, so the row stays centered where your ↑ ↓ pair was; the editor starts from the center of the site's (or TS's) own placement
- Tests: the one-time conversion of an old position, the row keeping its center when TS adds a button, and the editor's centered starting values (220 tests)

### v1.0.31
*2026-11-30*

- **TS's last-read button matches the arrows**: its themed icon was drawn at TS's 16px, so it sat small and low beside the 32px ↑ and ↓. It now takes the arrows' 32px box, with the bar tucked under the tip so the arrow keeps nearly their full width
- **Its hover fade works**: TS fades the button itself on mouseover, which cancelled StyleTower's fade and left the icon unchanged on hover; it now brightens like the arrows
- Tests: the last-read icon's size and hover override (218 tests)

### v1.0.30
*2026-12-01*

- **Holotower TS 2.9's last-read button**: TS adds a "scroll to last read post" button after the ↓ navigation button and moves the row 16px right to make room
  - With themed icons on, it showed as a second 32px down arrow; it now has its own themed 16px icon, an arrow onto a bar
  - Without a custom position, the row stays where TS puts it (StyleTower could reset it to the site's old offset); a saved position is put back after TS moves the row, and the position editor and Use Site Default start from TS's placement
  - Reverse Order still swaps only ↑ and ↓; the last-read button stays at the end
- **Delete in inlined posts' menus**: TS 2.9 gives inline-quoted posts a menu button that opens the post's own menu, but StyleTower's Delete submenu did not appear there. It now does, for posts on the current board; TS's Copy-text-only menu for posts not on the page is left alone
- **TS gallery**: its buttons stay TS's white under a StyleTower theme instead of taking the site style's tint, and the autohide quick reply keybind does nothing while the gallery is open
- Holotower TS 2.9 checked against every StyleTower hook; `reference/holotower-ts/` now holds 2.9, its diff from 2.8 and the updated touchpoints
- Tests: TS's last-read button with and without a saved position, the editor and site default, its icon and order; Delete in inlined posts' menus and the cases skipped; the gallery button color (218 tests)

### v1.0.29
*2026-10-29*

- **Toggle You is gone from the post menu**: Holotower TS 2.8 adds a (You) checkbox to every post's triangle menu, backed by the same `own_posts` store StyleTower's item wrote to, so the two sat side by side in each menu. Own-post and quoting-you highlights now rest solely on the `.you`/`.quoting-you` classes the site and TS write; the StyleChan-era `yourPost`/`hasQuoteYou` selectors, which nothing set any more, are dropped
- **Holotower TS 2.8 checked against every StyleTower hook**, nothing else needed changing: the oekaki toggle's new anchor markup still copies into the quick reply, TS adds its own outbox button and draft row to the quick reply, TS now marks posts on index pages too, and its wider highlight rules (OPs, inline quotes) stay beneath StyleTower's themed ones. The reviewed build, its diff from 2.7.2 and the procedure for checking the next release live in `reference/holotower-ts/`
- Tests: the Toggle You test now asserts the item is absent and the Delete submenu still appears (211 tests)

### v1.0.28
*2026-10-13*

- **Emote Previews** (Options → Misc → Integrations, on by default): hovering an emote shows it enlarged beside the cursor with its `:code:`, in the quote hover preview's colors. Clicking one in a post types the code into the quick reply where the caret is, opening it first in a thread (on an index page, into one already open), and/or copies it to the clipboard; each is a sub-option (Click to Paste Emote on, Click to Copy Emote off). Ported from the Holotower emote changes userscript and reworked: one set of delegated listeners covers emotes in posts that arrive later, in TS's inline quotes and in catalog teasers, with nothing to observe; the preview stays inside the viewport, comes down on a scroll and returns if the emote is still under the cursor; a copy reports success or failure in a toast; a click no longer folds and unfolds an autohide quick reply, and a quick reply the site builds after the click no longer breaks it; the options switch on and off live, without a reload
- The three places that open the quick reply (Pin Quick Reply, the autohide keybind, and now the emote paste) share one helper
- Tests: hover, placement and flipping at the viewport edges, later posts, scroll and removal, caret insertion and the never-focused clone case, quick reply opening, the thread/index/catalog page rules, clipboard success, refusal and absence, the pickers, live on/off, and the panel rows (211 tests)

### v1.0.27
*2026-10-09*

- **Streamable embeds no longer fill the post**: the site renders a Streamable link as a box that is as wide as the post and 90% as tall, with the player inside, so with Fit Width (replies stretched to the page) the player took the whole page width and more than a screen of height, most of it the player's white and black padding around the clip. The box is now 480×270, 16:9 at the height of the site's own [Embed] players, and inset like a thumbnail
- Tests: the embed rule, its selector on the site's markup, and that a post body carrying the site's inline padding is left alone (192 tests)

### v1.0.26
*2026-09-30*

- **Saving an edit to a theme no longer selects it**: the edit is stored and the selection stays on the theme that had it, so editing a theme you are not using returns the page to your theme once the editor closes. Editing the selected theme keeps it selected and shows the edit. Editing a default theme still adds a [Modded] copy, which is no longer selected either: click its tile to use it. Only a theme made with Create becomes the selection (StyleChan made the same change in its v1.9.2)
- **System Theming**: a saved edit no longer points the active Dark or Light theme at the edited theme. A theme made with Create was meant to take the active Dark or Light slot, but the page kept the old theme and the panel's Save put the old slot back; the slot's select now moves with it, so the new theme shows at once and stays after Save
- Tests: saved edits to an unselected theme, the selected theme and a default theme, and an edit and a created theme under System Theming (191 tests)

### v1.0.25
*2026-09-30*

- **Shipped themes get real highlight colors**: BakaBT, RedUX, Solarized Light and ピンク in [themes/](themes/) carried black placeholders for the post, quoting-you, own-post and thread highlight colors, and Genergray a near-black for three of them, so their highlight borders painted black. The files now match StyleChan's fixed versions (its v1.9.2). A theme already imported is a stored copy: import the file again to pick up the colors
- **Importing a theme no longer selects it**: the imported theme is added to the list, stored and scrolled into view, and the selection and the page's theme stay as they were; click its tile to use it. The import used to switch the panel to the new theme as an unsaved selection, so the next Save made it the theme (StyleChan made the same change in its v1.9.2)
- **Three more themes in [themes/](themes/)**, from StyleChan: spx A and spx B by Vertette, and Heimdallr by burningwiththefiresoforc. Their colors apply in full; their custom CSS was written for 4chan and 4chan-X and mostly has nothing to match on Holotower
- Tests: the theme import case now checks that the selection, the page's theme and the saved selection are left alone (186 tests)

### v1.0.24
*2026-09-30*

- **Holotower TS 2.7 support**
  - Sauce Links reads the names TS's new Format Filenames gives URL uploads: X (`@user-statusid`), Bluesky (`@handle-bsky-postid-0`) and, new, pixiv (`@artist-pixiv-illustid_p0`), which gets a [pixiv] link to the artwork
  - A pixiv name no longer gets a broken 𝕏 link: the old pattern took any 13-character tail as an X status, and "pixiv-1234567" was one
  - TS's Oekaki button is copied into a quick reply that another script built before TS patched the form, also with Randomize Filename off
  - The Oekaki panel is painted with the theme's solid post, text and border colors (TS sampled a reply's background, which Reply Opacity can make see-through), and Rounded Corners rounds it
- **TS's URL Upload button in a pre-built quick reply**: with TS's Filename Changer off, the button sits beside Spoiler instead of in the filename row, and a quick reply another script built early never had it; it is now copied, in TS's order next to Oekaki. A copy made while the original was fetching starts usable instead of stuck on "Fetching…"
- **TS's posting controls reach a pre-built quick reply opened in a background tab**: TS patches the form only once the tab is shown, after the roughly five seconds of retries had run out, so Randomize Filename, the filename row, URL Upload and Oekaki never arrived; the copy now waits for the tab to be shown
- **Auto-Convert Images is retired**: TS converts images past the size or dimension limit to JPEG on every upload in a thread, so the option only duplicated it there. A stored value is cleared, and older exports skip it. WebP uploads now stay WebP, and on board index and catalog pages, where TS does not convert, an oversized upload gets the site's own error
- Tests: Sauce Links cases for each TS filename format (including an artist name that contains "-pixiv-"), the Oekaki and URL Upload copies (late insertion, TS's order, no duplicates, mid-fetch copies, a background tab), the panel colors, and the Auto-Convert retirement (186 tests)

### v1.0.23
*2026-09-27*

- **Mascots show in front of the SS-like sidebar panel**: the panel painted above every layer below the posts, mascots included, and with a dark theme it is 90% opaque, so a mascot placed in the sidebar was all but hidden unless Mascots Overlap Posts lifted it above the posts as well. The layers under the posts now have a fixed order: the theme's fixed background, then the sidebar panel, then mascots. Mascots Overlap Posts still raises them above the posts
- Tests: a source check on that stacking order (180 tests)

### v1.0.22
*2026-09-27*

- **Quote hover previews no longer lag**: scrolling past a run of quote links used to stutter. The site's cloned preview went through the whole per-post pipeline on every hover (and again when TS refilled it), Follow Cursor forced a layout on every mouse move and over-constrained the preview's width, and the last-reply and Recolor Even Replies rules used positional selectors on the thread's children, which made the browser re-resolve every post in the thread each time TS inserted or removed its hidden hover placeholder. Previews, TS's placeholder and inline-quote clones now take a fast path that only re-arms a copied loop video; the last-reply, last-post and even-reply marks are kept as classes by the script instead of positional selectors; Follow Cursor places the preview once per frame, anchored by its left edge, and from the remembered cursor position, so a preview that appears under a still cursor lands beside it at once
- **Smoother scrolling**: themes with a fixed background (Dark Flat, Photons + Odin, or any custom theme with a fixed attachment) had the browser repaint the whole viewport on every scroll frame; the image now sits on a fixed layer behind the page that scrolls for free. Replace Thumbnails no longer fetches every full-size image on the page at load: the full file loads as its post nears the viewport, with the thumbnail shown until then, and decodes off the frame. TS's hide-on-scroll header no longer zeroes the page's top padding on every change of scroll direction, which relayouted the whole page and shifted the content by the header's height
- **Snappier settings and editors**: a live settings change no longer rewrites an unchanged stylesheet or theme variables (each rewrite re-parsed the sheet, restyled the page and had TS re-sample colors), keeps the mascot it picked at load instead of drawing a new one and rebuilding it, and no longer re-queries every post's menu button. The theme editor previews a color drag once per frame, and a theme with an embedded image no longer re-validates megabytes of it on every apply. The quick reply's window-resize clamp runs once per frame
- Housekeeping: the element wait helper checks only added nodes instead of the whole page on every mutation, the DOM observer skips nodes it has nothing to do with (TS's scroll markers, its media hover image, notices), and the video-thumb checks stay off until a loop video exists
- Tests: a hover suite (thread marks, the placeholder, the clone fast path with video re-arming, per-frame placement, lazy and async thumbnails), a live-apply suite (unchanged stylesheet and variables left alone, stable mascot), cases for the fixed-background layer, the header mirroring and the editor's per-frame preview, and a source check that no positional selector returns to the thread's children (179 tests)

### v1.0.21
*2026-09-19*

- **FAQ page themed**: the FAQ (and the site's other static pages, which share its stylesheet) is painted with the active theme. The page uses the home layout, so its frame, banner, sidebar and windows were already themed, but its own components came with fixed colors: dark grey body text that was unreadable on a dark theme, a yellow hero and table of contents, white cards and notices, light table headers and rows, and yellow code pills. Headings, breadcrumbs, the "on this page" bar, cards, notices, tables, code and the "last updated" line now take their colors from the theme; notices keep the site's red or green left edge
- Tests: a FAQ fixture loaded at its real address, a check that every component of the site's page stylesheet has a themed rule with no fixed colors (165 tests)

### v1.0.20
*2026-09-07*

- The Scale conversion that runs on the first load after v1.0.19 now refreshes the export snapshot as well, so an export taken on that load carries the converted mascot widths instead of the old Scale values (which would only have been converted again on import)
- Tests: importing a v1.0.18 export converts Scale on the in-page re-init and round-trips through export field by field; an export after the conversion carries the converted list

### v1.0.19
*2026-09-07*

- **Mascot sizing reworked**: Scale is no longer a stored property. The editor shows Width, Height and Max Width as OneeChan does, with a scale tool below them (« ‹ 100% › » ↺: single arrows step 5%, double arrows 10%, and the percent field steps 1 with the arrow keys or 10 with Shift) that resizes Width, Height and the clip values relative to their values at 100%, captured when scaling starts. An auto size scales from the size the mascot shows at, not the raw image; a lone auto side stays auto so the picture keeps its shape; typing a size makes it the new 100%; reset restores the captured values; the percent itself is never saved. Max Width is honored as a 300px window: an auto-sized image scales down to fit it, an exact size shows as typed and anything past the window is clipped out, and Push In moves the image inside the window. Stored Scale values are converted once, from each image's real width, into the Width they produced, so tuned mascots keep their size on screen; imports carry the conversion marker
- **Editors step with the arrow keys**: in the mascot and Navigation Buttons editors every value moves by 1 per press and 10 with Shift. Sliders take all four arrows and stop at their ends, typed fields take Up and Down, and the Width, Height, offset and clip text fields keep their unit ("20px" to "21px", "40vh" to "50vh") while non-numeric text such as "auto" is left alone. A stored value past a slider's range widens the slider instead of being clamped
- **Quick reply stays in view**: the form is kept fully inside the window whenever it or the window changes size (a resized comment box, TS rows, file thumbnails, the captcha), moving up or left when it overflows and capping the comment box when the form alone is taller than the window. It remembers where it belongs, the spot it opened at or was last dropped, so a form pushed up to fit returns to its place once it shrinks; a plain click on the title bar leaves that spot alone. Vertical Tabbed keeps its CSS docking
- **Quick reply autohide survives the file picker**: the OS file dialog takes the window's focus while the field stays the form's active element, which used to collapse the form under the dialog and leave it collapsed; the decision now waits until focus has settled
- **Export keeps the panel open**: clicking the download link no longer closes the options (which asked "Discard unsaved changes?" and threw the changes away on confirm); the Export button comes back for another export
- Tests: a quick-reply position suite, ResizeObserver and image-load shims in the harness, and cases for the scale tool, the cap window, the Scale conversion, arrow stepping, Export and the autohide focus rule (161 tests)

### v1.0.18
*2026-09-06*

- **Navigation button placement**: a new Navigation Buttons row in the Sidebar section with a Set Position button. It opens an editor like the mascot one, floating the site's ↑ ↓ buttons above the overlay, with sliders for scale, horizontal and vertical offsets, spacing (up to 300px) and a Reverse Order switch; every slider has a typed number field beside it, and a typed value past the slider's range widens it. The buttons can also be dragged into place on the page while the editor is open. Save persists at once, Use Site Default clears it, Cancel and Escape restore the stored placement, and the placement is included in exports. The arrows use a tightly cropped icon so reversing the order leaves no hidden gap, and the editor is painted with the theme's colors
- **Settings apply live**: every control in the options panel takes effect as soon as it changes (typed sizes after a short pause), while only Save writes to storage. Cancel, Escape, the backdrop and the header toggle ask "Discard unsaved changes?" when something is unsaved and revert to the stored settings on confirmation; Save closes without asking. Theme tiles preview live and theme file imports show up at once. The Tower/changed pills now cover Navigation Buttons, Fit Expanded Images and Follow Cursor
- **Theme custom CSS is isolated** in its own style element right after the main sheet, so an unclosed brace no longer swallows every StyleTower rule after it (sidebar, quick reply, icons, catalog, options), and the theme's rules win ties. Custom Font names and theme background image URLs are escaped, so a quote or parenthesis can no longer end a rule early or drop the theme variables after it
- **Startup is resilient**: each feature runs guarded, so a site change that breaks one hook no longer takes the theme down with it. Saves that fail (quota, blocked storage) are reported by name instead of silently dropped
- **Upload and import fixes**: Auto-Convert Images passes non-image uploads through untouched and hands the original file back when a decode fails. Settings import brings custom themes (sanitized) and Hidden Themes over from StyleTower/StyleChan exports, checks theme indices against the imported list, skips junk values, and stores saved site settings where the Restore button reads them. Themes missing secondary colors (older StyleChan/OneeChan exports) derive them from related colors instead of painting black
- Fit Expanded Images works again (its rule depended on a 4chan-X class); Fit Post Menu's right margin applies; Follow Cursor targets the site's own hover image and its description says what it does; Delete Post removes the post (or its file block) on success and returns to the board index after deleting an OP
- Relative Post Dates is retired: the site's own "Show relative time" covers it, and an enabled setting migrates to the site's key
- Theme tiles: hiding the selected default theme moves the selection to the first visible theme (also when a stored selection points at a since-hidden theme at load); the inert SFW/NSFW labels are replaced by a Selected marker; a half-typed hex in the theme editor keeps the current color instead of flashing the page black; Escape closes an open theme or mascot editor first, then the settings panel
- Auto scroll counts real posts only, so an open TS hover preview or inlined quote no longer stops the next real post from scrolling; replaced WEBM/MP4 loops carry preload="none" so offscreen loops fetch nothing on load; comment drafts are keyed by board and thread, so the +50 view of a thread shares the draft of its full view; the quick reply no longer polls for TS's posting controls when TS is not installed; an auto-hidden header leaves no top padding
- Saving an option that only takes effect on the next load shows a toast naming it, with a Reload now link; arrow keys step UI Font Size and Backlink Font Size like Font Size; the Export button says the file includes the saved Holotower name, email and post password
- The theme converter on the GitHub Pages tools site keeps a StyleChan/StyleTower theme's header colors and carries the hover keys instead of overwriting them with fallbacks
- Housekeeping: dead CSS for classes nothing sets on Holotower, unused theme variables and icons, duplicate selector groups and dead script members are gone; the Chrome extension uses manifest v3 with trimmed permissions and the dead update plumbing is dropped; userscript grants match the calls actually made; ESLint is clean (with a parseInt radix rule); a jsdom test suite (`npm test`) covers the script, and CONTRIBUTING documents build, test and release

### v1.0.17
*2026-08-29*

- **Holotower TS 2.6 support**: TS now ships its own ImgOps links, so the ImgOps Links integration (and its option) is gone — it only produced a second set of links. The X/BSKY Sauce integration stays; TS has no equivalent
- TS's new Hash Navigation "#" links beside backlinks keep their "#" instead of being painted as a second backlink arrow under Backlink Icons, sit 4px off their backlink at two points over the backlink font size (hover and inline clones included), and are left out of Underline QuoteLinks
- Switching themes, or previewing one in the editor, now fires the site's style-loaded event so Holotower TS re-samples the post number, backlink and file info colors it caches for inline quotes and scroll markers — they used to stay stale until a reload

### v1.0.16
*2026-08-21*

- Hover previews and inline expansions of posts with a replaced WEBM/MP4 thumbnail show a single playing loop, like the real post. Cloned previews used to get a second player built inside them (showing a playing video next to a stale one) — and the copied video had lost its muted state in cloning, so a preview could even have played audio

### v1.0.15
*2026-08-19*

- **The script now runs on https://text.holotower.org**, the imageless text mode of the site (boards.holotower.org stays matched until the site formally drops it)
- **Text boards are fully themed**: the text-mode home (side logo box, Welcome panel and Net Friends badges included) follows the active theme, file info lines and the Embed form row theme like their imageboard counterparts, and the text catalog's colors all follow the theme on desktop and mobile
- **The text catalog is redesigned**: instead of a nine-column table whose Preview column collapsed to a few characters inside sidebar layouts, each thread is a reply-style card — bold subject, R:/I: counts, post number and date in fixed columns that align vertically across every card, the preview clamped to three lines beneath, and STICKY/LOCKED/MAXED labels appearing only when set, evenly spaced. The quick filter and its "no matches" row work correctly, and below 700px the site's own stacked mobile layout takes over
- **Grid catalog polish**: clicking anywhere in a card opens its thread (links inside, text selection and modified clicks still behave; Ctrl+click opens a background tab), hovering visibly lifts the card with a smart-shifted background and link-color border on any theme, the R/I stats line drops to the muted metadata tone, card borders follow the theme at rest, and the grid breathes with slightly wider gutters

### v1.0.14
*2026-08-19*

- Replace WEBM/MP4 thumbnails only play while in the viewport: they start as they scroll into view (100px early) and pause once out of it, so offscreen loops no longer hold a display wake lock that blocks display sleep, and decode work scales with what's visible instead of the whole thread. Auto-updater posts arriving below the fold start paused, and a thumb whose expanded player is collapsed offscreen stays paused

### v1.0.13
*2026-08-14*

- TS's **Hide Inlined Posts** setting is respected again: StyleTower no longer force-shows the hidden originals. The faded/muted look for inlined posts now rides StyleTower's own marking (synced with TS's inline containers), so with TS's hiding off the originals fade exactly as before — and clones and hover previews are excluded
- The Post Decoration **Opacity** slider updates its percentage readout while dragging (the handler called a method the DOM library doesn't have and targeted the wrong class, so it threw on every input)
- Removed dead `customIMGB64` reads left over from StyleChan's image-upload flow

### v1.0.12
*2026-08-14*

- Saving a theme in the editor now always selects and applies it: the selection is set directly instead of simulating a click on the theme's preview tile, whose already-selected guard could skip both the selection and the save
- Under System Theming, saving a theme also assigns it to whichever Dark/Light slot currently governs the display, so the save is visible instead of appearing to do nothing; the Dark/Light dropdowns update in step
- Saving an edit with no changes no longer leaves the in-memory theme selection pointing at the removed live-preview slot

### v1.0.11
*2026-08-13*

- Unread Line recoloring now matches TS's marker as browsers actually store it: the inline `0 3px red` box-shadow is re-serialized (Blink stores `red 0px 3px`), so v1.0.10's authored-order match never applied

### v1.0.10
*2026-08-13*

- Theme edits now save reliably: deleting a theme removes it from the saved list and can no longer shift the selection onto the wrong theme (or reset to Yotsuba) after the next click, the per-theme SFW/NSFW buttons persist immediately, and a save fired while the options panel is closed can no longer wipe every user theme from storage
- Clicking a theme saves only theme state instead of silently committing half-edited settings from the other tabs; the tab Save buttons still save everything
- Theme editor: the dialog has its own themed background again, option rows alternate shading for readability, new themes start from the currently selected theme instead of an all-black palette (which also used to black out the page on the first live-preview keystroke), colors are validated as hex on save, opacities clamp to 0–1, quotes in names/authors no longer corrupt the form on round-trip, live previews keep the light/dark root classes in sync, and Cancel restores the correct theme under System Theming
- Editor preview: clicking any element jumps to its color field without firing the site's real quote/hover handlers, and a mock backlink hover preview shows the hover styling live
- New theme options **Hover Preview BG**, **Hover Outline**, **Hover Opacity** and **Hover Outline Opacity** control the backlink/quote hover previews and inline quote expansions (previously hardcoded); defaults keep existing themes looking identical
- **Unread Line** now actually applies: TS's hardcoded red last-read marker and the legacy `#unread-line` element both follow the theme color (the option previously did nothing)
- **Highlighted Threads** now backs the catalog highlight color when a pin setting has no color of its own (previously did nothing), and **Reply Selection** draws a first-party outline on highlighted replies
- **Reply Opacity** 0 no longer blanks the UI: it only affects posts and catalog/home cards, while dialogs, the post form, the watch menu and the QR handle stay opaque
- Native widgets (scrollbars, checkboxes, select dropdowns) follow the theme's light/dark scheme, catalog cards no longer flash Yotsuba-blue on hover, and ban pages are themed instead of unreadable light-on-white on dark themes
- Imported theme files are sanitized — colors validated, bgImg `data:` prefixes cleaned (a doubled prefix used to break backgrounds), foreign flags dropped (a `default`-flagged import used to vanish on reload) — and theme names are escaped everywhere they render
- Emote menu (companion userscript): the emote list no longer intermittently fails to attach on fresh loads with the QR already open, and its button and list wear the QR's themed input style with the button aligned to the Subject field
- Theme Creator tool: gains the new hover color/opacity fields plus Unread Line and Thread HL, a Custom CSS box, clipboard-API copying with honest failure reporting, and no longer extracts English words like "decade" as colors

### v1.0.9
*2026-08-11*

- Replace JPG/PNG now actually save: on installs using userscript-manager storage, the settings migration mistakenly re-ran on every page load and reset both to off (a wrong storage-flag reference the localStorage-based tests couldn't catch)
- Replace WEBM/MP4 now actually replaces: the site links video thumbnails to its player page (`/player.php?v=…`) rather than the file, so the format detection never matched — the file URL is now read from the player link
- Replace Thumbnails settings apply immediately on Save instead of needing a page refresh
- New **Replace WEBP** sub-option: sharp full-resolution WEBP thumbnails (Tower accepts WEBP uploads); animated WEBPs animate

### v1.0.8
*2026-08-11*

- Provenance badges in the options, in the style of 4chan-neXT: a green **Tower** pill marks options added relative to upstream StyleChan, an orange **changed** pill marks ones whose behavior differs here (including the reworked Mascots tab)
- **Replace Thumbnails** with per-format sub-options replaces Animated GIF Thumbnails (existing setting migrates automatically): Replace GIF animates thumbs, Replace JPG/PNG show sharp full-resolution thumbnails, and Replace WEBM/MP4 puts a muted looping video in the thumbnail slot — sound only plays in the site's expanded player, which keeps working (clicks pass through to it)
- **The home page is themed**: page frame, columns, side menu, Tower Tunes player, ticker, portal windows, poll and footer all follow the active theme instead of the hardcoded yellow look; the sidebar layouts no longer engage there (they rearranged the custom home header), and the home footer is no longer hidden
- With an Autohide Style, TS's quick reply keybind (default `q`, custom bindings respected) now shows/hides the docked panel — press to slide it open with the comment box focused, press again to tuck it away — instead of closing and recreating the form
- New **Mascot Max Width** option sets the sidebar-width cap globally; each mascot can override it in the editor (Default / Capped / Natural Size), and OneeChan imports keep both of its per-mascot states
- File lines: the missing space between the filename and the size/dimensions parenthetical is back, and the imgops link's brackets no longer split ("[imgops ]")

### v1.0.7
*2026-08-11*

- The script now also runs on https://boards.holotower.org (matched in the userscript metadata and the Chrome extension manifest)
- New per-mascot Max Width option (OneeChan's maxwidth flag): untick to show a mascot at its natural size instead of capping it at the 300px sidebar width; imported OneeChan mascots keep their flag
- Dynamically appended posts no longer get stray spacing: their `br.clear` separators are hidden like every other post separator (spacing comes solely from Margin Between Replies; nothing relies on the float clearing)

### v1.0.6
*2026-08-11*

- Mascot clipping now matches OneeChan's semantics: clip left/right always mean the visible sides of the image, even when it is flipped (clip-path applies before the flip transform, so flipped mascots previously clipped the mirrored side)
- Selected/NSFW theme now imports from OneeChan exports: its theme list is ordered differently from ours, so the index is resolved by theme name (themes StyleTower doesn't ship are skipped instead of mis-selecting)
- The options window closes after a settings import if the page isn't refreshed, so a later Save can no longer overwrite the imported values with the dialog's pre-import state

### v1.0.5
*2026-08-11*

Mascot system rebuilt in the style of the original OneeChan, with more control than either ancestor:

- New Mascots tab in the options (Main / Misc / Mascots / Themes) replacing the URL-row list: a gallery of tiles showing each mascot with its own filters and flip applied — click to select (selected mascots rotate randomly each page load), hover for edit/delete, plus Add / All / None controls
- The master toggle and display options live in the tab: Hide Mascots in Catalog, Mascots Overlap Posts, and Reduce Mascot Opacity (fade until hover)
- Per-mascot editor with live on-page preview while you type (the options window steps aside, like the theme editor). Simple mode keeps everything intuitive — Scale, Opacity, Raise and Push In sliders, Flip — while the remembered Advanced Editing toggle adds exact CSS Width/Height, precise pixel offsets (two-way synced with the sliders), page Side override, edge Clip and per-board lists
- Per-mascot image filters, all sliders: Grayscale, Sepia, Invert, Hue Rotate, Brightness, Contrast, Saturation and Blur (replaces the short-lived global Grayscale option)
- Scaling fixed: mascots can grow past the sidebar without stretching — the 300px sidebar-fit cap now only applies to fully auto-sized mascots, and the new Scale slider resizes from the image's natural size keeping its shape
- Settings import now properly accepts OneeChan and StyleChan exports, including mascots: OneeChan's mascot format (flat clips, maxwidth flag, no master toggle) and StyleChan's row format both convert to StyleTower's, renamed options map across (Decoration/Highlight/Scrollbar/Icon/Notification keys), OneeChan's global grayscale becomes per-mascot filters, and 4chan-only or foreign bookkeeping keys are dropped instead of polluting storage; theme selection carries over from StyleChan exports (shared theme list) with range checking

### v1.0.4
*2026-08-10*

4chan-parity pass over the index, driven by side-by-side comparisons with StyleChan on 4chan:

- Post alignment: OP blocks now share left/right edges with replies (the site gave OPs a lone 20px right margin), and the "N posts omitted. Click to expand." summary always renders between the OP block and the replies on the page background — it used to render inside the OP background for short OPs and escape it under tall ones
- Post hiding: one-click ⊟/⊞ hide buttons on every index OP and reply, styled like the thread-page ones. They proxy the site's own post-filter (the ▶ menu's Hide post and the old `[–]` link, which is now hidden), so hidden state persists in the site's storage and stays undoable from the menu; hidden posts keep a faded intro stub, and posts revealed via Click to expand get buttons too
- Header: the board list is now fixed (with auto-hide) on index and catalog pages, following the Fixed Header / Auto-hide Header settings saved in Holotower TS — TS itself only builds its header on thread pages; the site's "Pin/Watch this board" links are hidden
- New index control row above the post form: [Catalog] [Archive] [Bottom] [Refresh] with a loaded-N-min-ago label and a Search box that live-filters the loaded page's threads by OP text (bump-order/paged controls are server-side on 4chan and have no tower equivalent, so they are not faked)
- Pagination themed to match the header: brackets and pipe removed, current page boxed, Next/Previous as plain links instead of a white strip with buttons
- The script no longer overwrites `window.$`: the internal library is closure-local, so the site's jQuery survives even in environments that don't sandbox userscripts

### v1.0.3
*2026-08-09*

- Posts inlined via quote/backlink expansion are no longer hidden: the original stays in place faded and desaturated (readable again on hover, restored on collapse), with its hide button kept usable. Previously StyleTower's Fit Width display rules half-broke TS's Hide Inlined Posts, leaving the post visible but the hide button missing
- StyleTower's post display rules now respect TS/site hidden states (`.hidden-post`, `.hidden`) so hiding features can't be overridden by layout options
- Hovering quotes in the last reply no longer nudges the page footer (the last-post margin exclusion now ignores TS's injected hover helpers)

### v1.0.2
*2026-08-09*

4chan-parity pass over the whole thread view, driven by side-by-side screenshot comparisons with StyleChan on 4chan:

- Posts: body text gets the 4chan indent ("Normal" message margin now maps to 4chan's blockquote margin), vichan's asymmetric reply padding and `max-width: 94%` cap are removed (posts reach the sidebar), `p.intro` loses vichan's stray margins, the "File:" label is stripped from file lines, the post menu button sits after the post number instead of indenting the poster name, and own/quoting-you highlight borders use upstream's exact styles (dashed/solid)
- Thread header/footer: single-line footer ([Return] [Go to top] [Catalog] [Update] … stats), Catalog links bracketed and de-buttoned, the "Posting mode: Reply" banner reduced to a plain link row, and the bottom board list, "Expand all images", "Watch this thread" and floating [Threading] toggles hidden; the StyleTower header icon sits between [Options] and the TS menu caret
- Post hiding: hide/show buttons themed, hidden-post stubs sit on their own aligned line with breathing room and no longer capture the next post's hide button
- Expanded quotes: backlinks inside TS's inline clones get the full backlink treatment (icons, colors, fonts), expanded backlinks/quotelinks show a clear indicator (bold + dotted underline, or the down-arrow icon in Backlink Icons mode), and the upstream `.inline` container theming is restored
- Margin Between Replies rework: every setting (including Normal, now 4px) hides vichan's separator `<br>`s and forces its exact margin, making the ladder monotonic and spacing uniform under TS quote threading
- Sidebar: the SS-like border sits exactly on the sidebar edge, mascots stay inside it, and the floating QR button moves below the sidebar content
- Quick reply: the open QR anchors flush to the bottom (the site's global form margin pushed it 52px up), the vertical tab keeps its position, and any Autohide Style now opens the QR on thread entry automatically
- Animated GIF Thumbnails now survive the site's lazy-loading placeholder overwrites

### v1.0.1
*2026-08-09*

- Justified Text (catalog): counters and short label lines are no longer stretched across the cell — lines before forced breaks now center, and long teasers hyphenate to avoid huge word gaps
- README refresh: release-based install links, scope statement, feature highlights and current Holotower TS integration details

# v1.0.0 (StyleTower)
*2026-08-09*

- Initial release of **StyleTower**: StyleChan ported from 4chan to https://holotower.org (vichan) — selectors, page detection, quick reply, catalog, watcher, post menu (Toggle You, Delete) and relative dates now target holotower markup
- Scope: StyleTower styles the page and the features Holotower TS provides, without duplicating TS/site behavior. Accordingly removed: the custom file input, URL upload and filename randomizer (the site file selector plus TS Filename Changer / URL Upload cover these), and own-post/(You) marking (the site and TS Highlight Posts mark them; StyleTower themes the marks and respects TS's border-style setting)
- Integrates with Holotower TS: mirrors its fixed/auto-hide header state onto the root element for correct page clearance, and themes its notifications, post marks, inline quotes, archive posts and hover colors through TS's own CSS hooks
- Themed vichan/holotower elements the 4chan-era CSS never covered: form header cells, the "Posting mode" banner, the post menu (the site paints it with colors sampled at page load), the file-selector dropzone, TS's URL/filename posting controls, and the floating Quick Reply button (optional replacement image via the QR Button Image option; sidebar-aware placement)
- Quick reply: submit button moved to a full-width bottom row, TS posting controls are restored when another script pre-builds the QR before TS finishes, and sidebar layouts no longer push the submit button off-screen
- Dark themes no longer tint blue: the site stylesheet loaded for flashbang mitigation (e.g. Tomorrow) is disabled once StyleTower's CSS is active
- "Margin Between Replies" now works on vichan's `<br>`-separated posts, "Recolor Even Replies" parity is immune to TS's injected hover helpers, and OP backgrounds wrap the OP file
- The StyleTower menu link sits next to the site's [Options] link; themed SVG icons for both and for the scroll arrows (Use StyleTower Icons)
- New option: Animated GIF Thumbnails
- Folded in the standalone companion userscripts (each toggleable under Options → Misc → Integrations; disable the option before running a standalone copy): Auto Scroll, ImgOps Links, X/BSKY Sauce, Catalog Highlights and Pin. Inline quoting, custom fixes and soundposts are left to Holotower TS, which provides them
- Removed 4chan-only features: pass, ads, blotter, TCaptcha single-view captcha (holotower uses Cloudflare Turnstile), 4chan X support
- Storage uses the site's native formats (`own_posts`, `watch_js`) so marks are shared with the site's own scripts

---

## v1.9.0
*2026-07-31*

- Style some elements that were previously unaffacted by Rounded Corners
- Stylechan can now more correctly adapt to the mobile version of 4chan
- Small fixes and menu adjustments

**4chan:**
- New option: Randomize filenames
- Stylechan menu will also appear in the bottom navigation (issue #37)

### v1.8.2
*2026-07-22*

- Remove some accidental rules causing the QR to be fixed at the bottom (issue #35 by @tetra65)

### v1.8.1
*2026-07-20*

- Set a max height on captcha images
- Increased z-index of QR textarea so it doesn't show behind captcha
- Fix an issue where 4chanX was preventing the QR form from expanding towards the top

## v1.8.0
*2026-07-20*

- New option: Larger Captcha Tasks (issue #33 by @Pentaphon)
  - Increase the size of the captcha challenges
- New theme added to Wiki: Kuma by @Jamayyy
- Some changes to how StyleChan listens for image picking for Auto-Convert (issue #30 by @Pentaphon)
- Small CSS changes
  - Removed some of the height limitations on the QR textarea
  - Small NeXT adjustments

**4chanX:**
- Bottom board list will now be shown if the *Hide bottom board list* option in the header is disabled

**4chan:**
- Replace the native 4chan QR file input
  - Upload files by URL (or paste an URL link anywhere on the page)
  - Edit file name
  - Drag and drop files now works anywhere on the page
  - `Shift` + `Click` or *X* to remove a file
- Fix for backlink icons
- Replace native menu button with a nicer symbol
- Menu button will now follow backlink color
- New: Add a Delete Post entry to the post menu

### v1.7.3
*2026-07-17*

**Auto-convert images**: Refactor
  - Will now also convert other image formats such as JXL or AVIF
  - Should now correctly check and convert images above the dimension limits (issue #30)

### v1.7.2
*2026-07-12*

- Hashlinks will now follow the Backlink Color and Backlink Font Size (issue #31)
- The Anonymous name when using 4chanX's Anonymize option will now also follow Font Size
- 4chanX icons in the header can now follow Font Size more closely and grow/shrink in size
- Menu entries, Catalog Stats and File Info will now correctly follow Font Size, but reduced at 82%

### v1.7.1
*2026-06-14*

- Fix a formatting issue where certain 4chan posts were breaking the export of the StyleChan's JSON settings

## v1.7.0
*2026-06-11*

- New option: Highlight Opacity slider

### v1.6.4
*2026-06-10*

Updated userscript meta:
- StyleChan will no longer apply to Email Verification, Pass and Auth pages
- Removed HTTP entries

### v1.6.3
*2026-06-10*

- Adjust a CSS rule causing the QR textarea to lag when expanding

### v1.6.2
*2026-06-07*

Try the new online Stylechan theme creator: https://3nly.github.io/StyleChan/

- Revert a change that caused (You)s to not work on 4chanX and XT if they weren't enabled for vanilla 4chan

### v1.6.1
*2026-06-06*

- Fix an issue with (you) highlights when using 4chanX and XT
- Improve how Custom CSS is added so it doesn't break with certain symbols

## v1.6.0
*2026-06-03*

- New option: Use StyleChan Icons
- Updated old themes in the Wiki to work with the new StyleChan
- Removed text shadow on 4chanX notifications when styled
- XT watch icon will no longer be off-center on Firefox
- Fix an issue where names were doubling when using 4chanX's Anonymize option

### v1.5.5
*2026-06-02*

- Fix a stupid mistake where I hid the Cloudflare iframe in the captcha
- Catalog Links: Fix an issue with Catalog Links triggering with 4chanX enabled
- Custom Themes and saved 4chan settings will now be included in script's backup JSON file

### v1.5.4
*2026-06-02*

- Auto-Convert Images: will now also resize images if above the dimension limits as in feature request #30 (@Pentaphon @saxamaphone69)
- Rounded Corners: will now also apply to userscript menus and buttons
- **Add/Create Theme:** refactored the dialog
  - Now shows a clickable dummy post
  - Now shows on the side of the screen
  - Added ⇆ toggle to switch sides
  - Scroll up or down to see all the rules
- Minor code cleanup and CSS adjustments

### v1.5.3
*2026-06-01*

- Fix an issue with Save and Cancel buttons not working in the Themes tab

### v1.5.2
*2026-05-31*

- Further options menu improvements and size responsiveness
- Board title now correctly gets the custom font and font-weight applied

### 4chan:
 - Further theming improvements
 - Navigation bar, board title, pinned threads, post preview, catalog TW, now styled appropriately

### v1.5.1
*2026-05-30*

- Adjusted the script's defaults
- Autohide Style: Add a *Disabled* option to Autohide Style in feature request #29 (@john32b)
- Single View Captcha: Fix a small issue where the captcha description jumped up when requesting a new captcha after expiration
- Fix minor position issues with the Announcement and Board Name on XT forks

### 4chan:
- Remember Comment Draft: Will now work for the Quick Reply
- Quick Reply: Add maxlength feature to Name and Comment fields
- Fit Post Menu: Fix position of post menu button when using the option
- Show Reply Form: Fix a display bug with the option in the menu

## v1.5.0
*2026-05-29*

*We're stable naow!*

### 4chan X / XT
- Style 4chanX Notifications: removed the **X** button, toasts can now be dismissed by click, same as Stylechan's toasts
- **New option:** Show Original Form

### 4chan
- **New option:** Follow Cursor
  - Allows hover images to follow the cursor
- Announcement icon:
  - Will now be part of navigation links, clicking the icon will toggle the 4chan global message
- Catalog Links: will now work for board dropdown list
- Restore 4chan settings button: the page will now reload automatically after 2 seconds

### Other Changes
- Remember Draft Comment: improve the option, will also try to use GM storage and fallback to localStorage if not available
- Style Scrollbars: Improve the color choice
- Adjust and fix a few issues with the Add Theme dialog
- Changed a few option descriptions
- Small CSS fixes and adjustments here and there

### v1.4.4
*2026-05-29*

*Thank you for your patience and using Stylechan!*

**4chan XT**: Fix an issue where the XT script wasn't being correctly targeted, causing all native 4chan options to trigger and some of the CSS rules to fail
- Rework the Add Theme dialog in issue #27
- Scrollbars will now correctly be colored when live editing a theme
- StyleChan links and version will no longer be targeted by the *UI Font Size* option
- Fix an error when saving a custom theme that prevented the use of the Close button

### v1.4.3
*2026-05-29*

- Force update
- Same changes as 1.4.2

### v1.4.2
*2026-05-29*

- Fix the script not correctly targeting XT
- Fix for the theme edit dialog being broken in issue #27
- 4chan: Fix for OP highlighting not working
- 4chan: Fix for Toggle You missing from OP post
- Update userscript defaults

### v1.4.1
*2026-05-28*

- Remove `:has` selector on backlink icons which was causing slowdowns on entering a thread
- Separate the catalog stats to stay slightly smaller than the UI Font Size (still follows this option)
- Fix a few broken or repeated rules
- Improve GM fallback
- Changelog link will now direct to the releases page

4chan:
- Styled the Spoiler checkbox in QR and post form
- Styled the post form a bit more
- Fix the Thread Watcher border not being styled

## v1.4.0
*2026-05-28*

### Refactor
- Rewrite how font family is handled by @SystemPatch in #24
- Remove a lot of dead or useless code, especially for theme conversion from older userscripts
- StyleChan's menus are now more responsive to size changes

### New Options:
- Font Family
  - This option has been expanded with new font options, the script will now detect the user's OS and show common font options for that system
- Custom Font
  - This option allows users to type the (exact) name of any font from their system to use within the script, writing anything overrides the "Font Family" option
- Style Scrollbars
  - This option will style the scrollbar with the theme's colors

### 4chan

The 4chan inline script is now a first class citizen within StyleChan and every option should work accordingly.

- The global announcement is now styled
  - Will show a small *! bubble* :speech_balloon: on the left to check the announcement on hover
- New option: Relative Post Dates
- The *Vertical Tabbed* quick reply hiding option is now working
- The *Animated Transition* option is now working
- Remove the bottom arrow from header navigation
- Style the post menu when using Fit Width option

### Changes:
- The script will now automatically adapt the menu options to only show 4chanX or 4chan options depending on usage
- QR *Expanding Form Inputs* will only expand on focus now
- Add localStorage fallback for certain userscript managers (@autoclave73 in macOS userscripts extension support #26)
- Rewrite how the fonts are applied (@saxamaphone69 in #24)
- Various script linting improvements and small CSS fixes

## v1.3.0
*2026-05-25*

**The 4chanSS renaissance!**

### Refactor
- Stylechan no longer uses jsColor for color picking
- Elements like checkboxes, selectors and inputs are now styled using CSS
- Coloring and live theming now use global CSS variables
- Despite the many new features added we still lost 200 lines of code over the last version!

### New Options:

Main:
- Single View Captcha > Auto Submit
  - This option will submit the post automatically after the last challenge is picked

Misc:
- Enable Mascots
  - Mascots are back due to popular demand but in *lite form*, this time we won't bother ourselves with rendering them and slowing down everything on every page load
  - Mascots can be added as external URLs or as base64
  
4chan native:
- Watch Thread on Reply
- Highlight Posts Quoting You
- Highlight Own Posts

### Changes:
- The theme editor is now more responsive to resizing
- Caveat with live theming: Older Firefox versions may still use a weird old color picker, not something we can change
- Select inputs now have an arrow
- Add maxlength to Name and Subject fields in feature request #23 (@Pentaphon), will also flash red when hitting the limit
- 4chan: Added a Toggle You option to the post menu
- 4chanX: The You toggle now has its checkbox back
- Improve CSS loading
- Various small code changes and improvements
- **A minified version of the script is now available (StyleChan.min.user.js)**

### v1.2.2
*2026-05-23*

- New option: System theming
- Improve script responsiveness
- 4chan: Fix Mobile button in header not being hidden in catalog
- Remove further dead code
- Small changes and improvements

**PR by @SystemPatch:**
- Single view captcha: Fix unclickable link in PR #22

### v1.2.1
*2026-05-22*

- Catalog selects will no longer be targeted by UI Font Size

**4chan:**
- Normal Autohide style for the native QR is now working
- Fix Catalog Links not applying correctly
- Remove the useless [Mobile] and [Search] links from the header
- Fixes for board banner and board name interactions with the sidebars and catalog
- Hide checkbox in quote previews

## v1.2.0
*2026-05-22*

**StyleChan has a new Misc tab with various new options!**

*Never obsolete*

We continue to improve StyleChan for the changing environment, as 4chan X/XT maintenance gets shaky StyleChan will rely more on the native site script as a backup. Thank you to @SystemPatch for their contributions. 


### New Options:
Main:
- UI Font Size
  - This option will allow users to set a different font size for certain UI elements like dropdown menus, buttons, QR buttons.
  - Adjusted various elements of the QR and menus to allow for higher font sizes without breaking
  - Certain elements (13cdad228fee4abec8eecf112bd0b49d3971d5b2) are limited to 15px and will not go higher, or lower than 13px
- Show Reply to Thread Button > Show Only in Catalog
  - This option is geared towards the 4chan catalog so that it allows creating new threads in the catalog with the posting form
- 4chanX Header options -> moved to Misc tab

Misc:
- Toast Notifications:
  - Style 4chanX Notifications
  - Center Notifications
  - Full Border
    - This option gives the toasts a full border; the border width and style follow the same rules as Decoration Width and Highlight Style options in Post Decoration
- 4chan: Pin Quick Reply
- 4chan: Catalog Links
- 4chan: Save & Restore 4chan settings
  - These two buttons will save or restore various localStorage keys for the native 4chan script

### Changes and Fixes:
- StyleChan will no longer save its options to localStorage but make use of GM storage
- The StyleChan menu button will now appear in the 4chan mobile version of catalog
- Styled the 4chan posting form a bit more
- Posting form now correctly allows for single view captcha, image auto-conversion and comment draft saving
- GIF files will no longer be converted
- The native QR will now better adjust to the sidebar as well as the spoiler option 
- Add an Inset option to Highlight Style
- Fix for sub options in the StyleChan menu not being collapsed without 4chanX
- Fix [code] content rendering outside the viewport in long hover posts
- Refactored some old code and how classes are added to the DOM
- Removed a good amount of unused code
- Various CSS changes and fixes

**PR by @SystemPatch:**
  - Finish styling new Captcha
  - Adjust spacing for inline posts when using bottom backlinks
  - Add support for XT's Scroll Markers
  - Fix issue with overlap in single view captcha


### v1.1.1
*2026-05-18*

- Fix for single view catcha jumping up when requesting a captcha
- Fix for 4chanX menu moving from its usual placement
- **4chan:**
  - Fix for reply button color
  - Fix for Mod capcode color
  - Fix for index navigation buttons
  - Remove the excess width from the File input
  - Fix an issue where certain 4chan stylesheets were being blocked due to a broad rule

## v1.1.0
*2026-05-13*

**StyleChan has new options and features!**

**New option:** Remember comment draft
- This option will save any text left in the comment text area of the QR into the localStorage of the browser after 5 seconds of not typing. The text is restored on every page load until it is submitted or erased. Up to 10 drafts are saved. Cleaning of the drafts happens every time a new draft is saved, drafts older than 24 hours are then removed.

**New option:** Single view captcha
- This option is an adaption of the captcha formatter script, it will show captcha challenges in a single view. Selecting a challenge moves to the next challenge. No keyboard shortcuts.

**New feature:** Notifications
- StyleChan now has its own toast notification system and no longer relies on 4chanX. The notifications have four colors: info, warning, error and success.

Changes and fixes:
- Removed the limits on the font size option
- The StyleChan settings menu now has a background overlay when not using 4chanX and can be correctly dismissed
- Checkboxes will now be correctly riced when not using 4chanX
- Small CSS fixes

Added three new themes to the Wiki: Catppuccin Late, Catppuccin Mocha, W10

### v1.0.39
*2026-05-11*

- Removed rule that was misplacing the reply navigation arrows (top/bottom arrows)

Further improved the script to work without 4chanX:
- Native theme style sheets can now load and apply their rules
- Fix link colors
- Fix backlink icons
- Fix OP post
- Adjusted Quick Reply (note: only the fade option will work, vertical QR is not supported)

### v1.0.38
*2026-05-06*

- Improve the hooking when selecting files through the file picker so StyleChan picks them up before 4chanX

### v1.0.37
*2026-05-06*

- Preliminary support for inline 4chan extension to work without 4chanX present
- Add a new option: Auto-Convert Images, this option will auto-convert any drag&dropped or selected images that are WebP or above the filesize limit to JPEG (variable quality)

### v1.0.36
*2026-01-19*

- Add live theming preview for editing and creating new themes

### v1.0.35
*2025-12-20*

- Some performance improvements with newer, native JS and better caching
- CSP-friendlier custom CSS processing
- Add *More Themes* button to Themes tab

### v1.0.34
*2025-12-18*

- Style changes for the new captcha to match StyleChan theming
- Small border radius fix for QR inputs

### v1.0.33
*2025-02-21*

- Inlined replies will now make a better use of space when Fit Width is enabled

**PR by @SystemPatch:**
- OP is now affected by Margin Between Replies when OP Background is enabled.
- Make the thread unread line more adaptable to when Margin Between Replies is set to None or Overlapping Borders. Unread line will now overlap the post borders instead of pushing apart the posts.
- Finish styling native index nav buttons. Index buttons added to rounded corners option.

Fixes:
- Add .identityIcon.
- Dead backlink becoming uncolored in XT.
- Add width to input transitions. This fixes the search boxes on the index not having the expanding animation.
- Remove the search box IDs from border color styling. This fixes the search boxes not having their focus border.

### v1.0.32
*2025-01-16*

**PR by @SystemPatch:**
- QR: Adjustments for recent XT update

### v1.0.31
*2025-01-08*

- Small fixes for errors in browser console regarding icons and cookie

### v1.0.30
*2025-01-07*

- Add option to show 4chan Pass link
- Style native catalog index buttons
- Disable QR transition by default
- Move 4chan Pass options to Main Rice

**PR by @SystemPatch:**
- Prevent link color from overwriting spoiler
- Native catalog thread margin
- Option title line-height
- Thumb opacity won't affect full inline images
- Report page style
- Several small fixes

### v1.0.29
*2024-12-30*

- Fix for Fit Post Menu applying to the catalog
- Fix for weird interaction from issue #6

### v1.0.28
*2024-12-29*

- New option: Invert Spoiler (under Main Rice) (#7)
- New option: Fit Post Menu (only available when Fit Width is enabled) (#8)
- Fix for post menu slightly moving position when menu is opened
- Fix for certain board titles being cut off when Minimal Sidebar is enabled
- Fix for Vertical Tab QR breaking when Sidebar is disabled (#10)
- Potential fixes to flashing of unstyled content when loading a 4chan page (#6)

**PR by @SystemPatch:**
- Party hats will stick to OP now.


### v1.0.27
*2024-12-14*

- Add option for QR transition

**PR by @SystemPatch:**
- Set file type for theme import
- Add field class to CustomCSS textarea
- Adjust textbox color transitions
- Prevent inline posts from getting recolored
- Fix padding around inline reply header
- Add some padding-top for board title
- Extend edge of SS-like sidebar into header
- Add banner into rounded corners
- Clarify description for expanded images option
- Fix large unified thumbnails for native catalog
- Get QR transitions working again 

### v1.0.26
*2024-12-04*

- Use a different icon for 4chan XT
- StyleChan will no longer apply CSS to 404 page

### v1.0.25
*2024-12-03*

- Remove 4channel from meta
- Margins will no longer apply to the report window

### v1.0.24
*2024-11-29*

- StyleChan's options menu should now be more adaptive to the viewport
- Increase visibility of options tabs

**PR by @SystemPatch:**
For cases where reply opacity is used, usually with a BG image:
- 4Chan X/XT and Stylechan options will not use opacity for readability
- Recolor even replies will use the opacity value, and not overwrite the post highlight when linked to.
- Flash/Expired table will use recolored rows always, to prevent transparent rows
- (per previous commit) Have table background disable when post is highlighted

### v1.0.23
*2024-11-29*

- Rewrite of Quick Reply and Sidebar CSS
- Changed defaults for a few options
- Fix for theme custom CSS not working
- Made StyleChan's options menu a bit more responsive for smaller screens
- Made 4chan X/XT's header bar more responsive for boardlist and settings icons
- Fix for Unified Thumbnail Size in the catalog not working with large thumbnails
- Fixes for /f/ - Flash board: 
  - Embeds will no longer be hidden behind other elements
  - Catalog and OP posts visual changes
- Various small fixes

### v1.0.22
*2024-11-28*

- More browser-specific fixes for QR (sorry)

### v1.0.21
*2024-11-28*

- Browser-specific fixes for QR

### v1.0.20
*2024-11-28*

- New option: Backlink shadow
- New option: SS-like sidebar
- Fixes for StyleChan icon when using 4chan XT
- Fixes for banners and board titles
- Fix for justified text in catalog
- Small QR fixes
- Adjusted defaults
- Various small fixes
- Removed: Backlinks on Bottom option (broken for OP posts)
- Removed: ExLinks support (deprecated?)

**PR by @SystemPatch:**

- Fix issues in ad removal code in script
- Danbo ads are now fully accounted for and adjusted
- [Advertise on 4chan] banner can be toggled independently
- Updated settings

### v1.0.19
*2024-11-26*

- Add basic 4chan XT support
- Add new theme: Blue Phallus

### v1.0.18
*2024-11-26*

- Fix inline posts not rendering correctly
- Prevent QR textarea from getting scrollbars (this time for realz)

### v1.0.17
*2024-11-26*

- Add padding to top navigation links
- Various small fixes for QR
- Prevent QR textarea from getting scrollbars


### v1.0.16
*2024-11-26*

- Fix inline OP posts getting cut off when window size is reduced
- Fix inline OP posts margin

### v1.0.15
*2024-11-15*

- New feature: Show 4chan Pass Users
- New feature: Fit expanded images to post size
- Fix for Navigation Links
- Fix for 4chan ads not showing/hiding correctly
- Various small CSS fixes
- Removed: Compatibility fixes with loadletter 4chan X (deprecated)

### v1.0.14
*2016-12-01*

- Add title attributes to checkboxes
- Give native catalog thread backgrounds equal height regardless of content size
- Change margins on native catalog to show 6 threads per row

**ccd0:**

-  Rice reverse sort checkbox. (4chanX #97)

### v1.0.13
*2016-10-31*

- Fix body margins

### v1.0.12
*2016-10-23*

- Fix board banner showing outside sidebar (#96)

### v1.0.11
*2016-10-22*

- Fix Left Minimal Sidebar being broken
- Small native catalog fixes
- Show 4chan Pass link when enabled in 4chan X
- Don't hide Banner when Minimal Sidebar is enabled
- Add additional CSS rule to Stilig theme for OP background
- Change Blue Tone theme background

### v1.0.10
*2016-10-03*

- Add CSS for since4pass
- Fix Update and Reply to Thread not being underlined when Underline All Links was enabled


### v1.0.9
*2016-10-02*

- Fix bug introduced in last version with (You) posts not being highlighted

### v1.0.8
*2016-10-02*

YOU MIGHT NEED TO RESET ONEECHAN OPTIONS FOR THINGS TO WORK PROPERLY

- CSS for 4chan Pass signature
- Add options `Highlight (OP) quotes` and `Highlight (You) quotes`
- Rename `Highlight` options

### v1.0.7
*2016-10-01*

- Updates for new 4chan X catalog
- Add option `Show Board Banners`
- Changes to native catalog for backgrounds and margins
- Some page 404 touch-ups

### v1.0.6
*2016-09-22*

- Small bugfixes

### v1.0.5
*2016-09-21*

- Fix for 4chan X catalog (#85)

### v1.0.4
*2016-09-20*

- Update remaining classes (#85)
- Style Tegaki links and native catalog post previews
- Small CSS fixes

### v1.0.3
*2016-09-17*

- Style embed window on /f/
- Update class thread-view -> is_thread (#85)
- Small CSS fixes

### v1.0.2
*2016-07-08*

- Update user-agent classes for 4chan X v1.12.0.0+

## v1.0.1
*2016-05-19*

- Fix banner border showing up while loading
- Remove unused stuff from OneeChan
- Remove 4chan Dark Upgrade theme

### v1.0
*2016-05-19*

Stylechan release.
