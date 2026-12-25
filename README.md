# Bookmarklets

[Browse the collection and install a bookmarklet](https://hypercub3.github.io/Bookmarklets/)

A collection of bookmarklets made by me and forked from others. Thank you for the help, Gemini.

On desktop, drag the button from an installer to your bookmarks bar. On mobile, copy the code and replace a saved bookmark’s URL. Only run code you trust. A bookmarklet operates on the page you have open.

**My Favorites** shows the tools you star on the homepage. Click ☆ to add a gold ★ or click it again to remove it. Favorites are saved in this browser’s local storage by installer path. Clearing site data removes them.

**Recommended** shows my public picks, marked with a blue ★ or + in the catalog. Personal stars leave these recommendations unchanged. Use **All** to see both alongside the rest of the collection. Search and category filters work in all three views.

Within each category, personal favorites come first, followed by my ★ picks, my + picks and the remaining tools. Each group keeps its order from this file.

## Edit the catalog

**Show or hide imported highlighters** by changing `no` to `yes` or back on the line immediately below `### Highlighting` in the Markdown source. The switch includes color palettes. It defaults to `no`. Your original highlighters stay visible in either case. The live site reads the change after publication. Run `node tools/sync.cjs` to refresh the offline copy.

The highlighter files in [the collection before the import](https://github.com/Hypercub3/Bookmarklets/tree/ab66d7d0eb2b7e043531299f5a999f045f81c24b/Highlighters) determine the original set. End a bullet with `<!-- imported -->` to put the whole tool behind the switch. For a mixed menu, `<!-- originals: 1,3 -->` keeps the first and third versions visible when the switch is off. Count from 1 for Standard. Unmarked entries are always available unless their category is hidden.

**Hide a category** by putting `<!-- visible: no -->` on the line below its heading. Change `no` to `yes` to restore it. The change applies to the live catalog, search, recommendations and personal favorites. Installer links and saved stars stay intact. Run `node tools/sync.cjs` to update the offline copy too.

The homepage reads the list between the two catalog comments in this file. To change the order, move an entire bullet or a whole category, including its `###` heading. Use the same format to add an installer. The link must point to an HTML file in `Bookmarklets/`. The title, recommendation marker, description and optional version list are all editable here. Use plain text for headings and descriptions.

```md
### Category name
- [★ Tool name](https://hypercub3.github.io/Bookmarklets/Bookmarklets/tool.html) — What it does.
```

Start the link title with ★ or + to recommend a tool, or omit the marker for a regular entry. A leading ⭐ also counts as ★. A plus inside a name has no effect. Commit to main and wait for Pages to deploy. No build or separate sorting file is needed. Keep `.nojekyll` in the root so the browser can read the Markdown directly. For a local preview, run `python -m http.server 8000` from the repository root and visit http://localhost:8000/. Opening index.html directly shows the bundled copy. To refresh that offline copy or apply design changes from `assets/install.css` and `assets/install.js` to the standalone installers, run `node tools/sync.cjs`. When adding alternatives, keep the menu in order and add their descriptions to `tools/versions.json`. Check all entries with `node tests/catalog.cjs`.

<!-- catalog:start -->

### Reading & navigation

- [Heading Map](https://hypercub3.github.io/Bookmarklets/Bookmarklets/heading-map-bookmarklet-install.html) — Jump between headings in a collapsible outline that follows you as you scroll.
- [Save Reading Position](https://hypercub3.github.io/Bookmarklets/Bookmarklets/save-reading-position.html) — Save your place on a page and run again to resume, update or forget it.
- [Page Change Detector](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-change-detector.html) — Save a text snapshot and compare it on your next visit. See added and removed lines in color.
- [Sticky Notes](https://hypercub3.github.io/Bookmarklets/Bookmarklets/sticky-notes.html) — Write, color and resize sticky notes. Run again to reopen them on your next visit.
- [Auto-Scroll](https://hypercub3.github.io/Bookmarklets/Bookmarklets/auto-scroll.html) — Scroll down 500 pixels at a time while a long page loads more results. Run again to stop. · Versions: Standard / Stop button · quiet / Stop button · show summary / Stop button · 200 px
- [Expand & Collapse](https://hypercub3.github.io/Bookmarklets/Bookmarklets/expand-collapse.html) — Toggle disclosure panels, dropdowns and accordion buttons across the page.
- [Enable Context Menu](https://hypercub3.github.io/Bookmarklets/Bookmarklets/context-menu.html) — Restore text selection and right-click on pages that suppress them.
- [Heading Map v1](https://hypercub3.github.io/Bookmarklets/Bookmarklets/heading-map-v1.html) — Use the earlier version of the floating outline to navigate a long article.
- [Heading Accessibility Audit](https://hypercub3.github.io/Bookmarklets/Bookmarklets/heading-audit.html) — Inspect the heading outline, flag skipped levels and highlight headings that are hidden or visually hidden.
- [Readable](https://hypercub3.github.io/Bookmarklets/Bookmarklets/readable.html) — Read the main article in dark text on gray. Choose from four color presets. · Versions: Standard / Blue on charcoal / Black on green / Blue on black
- [WikiReader](https://hypercub3.github.io/Bookmarklets/Bookmarklets/wiki-reader.html) — Apply a reading stylesheet to wiki tables, galleries, image captions and differences between revisions.
- [Zoom In](https://hypercub3.github.io/Bookmarklets/Bookmarklets/zoom-in.html) — Enlarge the page by 20% each time you use the bookmark.
- [Larger Text](https://hypercub3.github.io/Bookmarklets/Bookmarklets/larger-type.html) — Increase inline font sizes by two pixels across the page.
- [Smaller Text](https://hypercub3.github.io/Bookmarklets/Bookmarklets/smaller-type.html) — Decrease inline font sizes by two pixels across the page.
- [Jump to Bottom](https://hypercub3.github.io/Bookmarklets/Bookmarklets/jump-bottom.html) — Scroll to the end of the current document.
- [Site Root](https://hypercub3.github.io/Bookmarklets/Bookmarklets/site-root.html) — Go to the root path of the current website.
- [Up One Level](https://hypercub3.github.io/Bookmarklets/Bookmarklets/parent-path.html) — Move to the parent directory of the current page.
- [PageZipper](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pagezipper.html) — Load PageZipper to join successive pages into one scrolling view.
- [Keep Alive](https://hypercub3.github.io/Bookmarklets/Bookmarklets/keep-alive.html) — Display the page in a full-window frame that reloads every 15 minutes.
- [Pop Out](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pop-out.html) — Open this page in a separate 1000 × 700 window.

### Highlighting
<!-- show imported highlighters: no -->

- [★ Translucent Highlighter · HSLA](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-hsla.html) — Mark every match with a transparent color on light or dark pages. Repeat a term to change its color. · Versions: Standard / With console logging
- [★ Pastel Highlighter · HSL](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-hsl.html) — Give each search a random pastel background and set matching text to black.
- [+ Black Text Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-black.html) — Pick from 15 pastels, replace older marks for the same phrase and restore your selection. · Versions: Standard / Refactored palette / Generated pastels / Random color · archive <!-- imported -->
- [Adaptive Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-adaptive.html) — Check the background at your selection and choose a matching light or dark palette. · Versions: Standard / Early build · keep selection / Early build · simple / Compact build <!-- originals: 1,2,3 -->
- [Highlighter Menu](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-menu.html) — Choose yellow, green, blue, red or gray from a floating menu in the upper left. · Versions: Standard / Original menu · four colors <!-- imported -->
- [Yellow Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-yellow.html) — Mark all occurrences of a selected or typed phrase in yellow, ignoring case. · Versions: Standard / Always prompt / Compact v2.1 <!-- originals: 1 -->
- [Green Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-green.html) — Mark all occurrences of a selected or typed phrase in green, ignoring case. · Versions: Standard / Always prompt / Compact v2.1 <!-- imported -->
- [Blue Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-blue.html) — Mark all occurrences of a selected or typed phrase in blue, ignoring case. · Versions: Standard / Always prompt / Compact v2.1 <!-- imported -->
- [Red Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-red.html) — Mark all occurrences of a selected or typed phrase in red, ignoring case. · Versions: Standard / Always prompt <!-- imported -->
- [Gray Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-gray.html) — Mark all occurrences of a selected or typed phrase in gray, ignoring case. <!-- imported -->
- [Material Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/material.html) — Switch between ten pairs of Material colors according to the page background. · Versions: Standard / Original · with neutrals / Early Material build <!-- originals: 1,3 -->
- [Paired Palettes](https://hypercub3.github.io/Bookmarklets/Bookmarklets/paired.html) — Choose a light and dark color set for highlighting on pages with different themes. · Versions: Standard / Palette 1 / Palette 2 · all colors / Palette 3 / Experimental A / Experimental B <!-- imported -->
- [Pastel Palettes](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pastel-palettes.html) — Highlight matching words with a random color from a fixed set of soft shades. · Versions: Standard / 30 shades / C2 / Original 9 shades / Original 30 shades / Classic 30 · v2.1 <!-- imported -->
- [Black Text Palettes](https://hypercub3.github.io/Bookmarklets/Bookmarklets/black-palettes.html) — Shuffle a palette of background colors while keeping the highlighted text black. · Versions: Standard / Palette 2 / Palette 2 · no grays / Small · seven colors / Original large palette <!-- originals: 3,5 -->
- [Basic Light Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/basic-light.html) — Use nine translucent swatches from pink to gray for matching phrases. <!-- imported -->
- [Seven Color Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/seven-colors.html) — Cycle through seven shuffled pastels with black text. Repeat a phrase to choose whether to change its color. · Versions: Standard / Automatic / Automatic · strong text / Random · seven colors / Yellow · black text <!-- imported -->
- [Contrast Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/contrast.html) — Choose from 15 light and 15 dark shades, then set each match in black or white for contrast. · Versions: Standard / Earlier background check <!-- imported -->
- [Pastel Recolor](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pastel-recolor.html) — Generate a fresh pastel shade for a phrase and replace its previous highlights with black text on the new color. <!-- imported -->

### Display & printing

- [+ Dark Mode Toggle](https://hypercub3.github.io/Bookmarklets/Bookmarklets/dark-mode.html) — Invert the page and rotate hues while compensating for images, videos and other media.
- [Smart Invert](https://hypercub3.github.io/Bookmarklets/Bookmarklets/invert.html) — Invert page colors while keeping most pictures and videos in their original colors. · Versions: Standard / Original · one-way
- [Black Background](https://hypercub3.github.io/Bookmarklets/Bookmarklets/darken.html) — Force gray text on a black background with distinct colors for links and visited links. · Versions: Standard / Stylesheet toggle / Legacy · one-way
- [Crop with Styles](https://hypercub3.github.io/Bookmarklets/Bookmarklets/crop-style.html) — Keep only your selection for printing and carry over the page’s stylesheets.
- [Plain Crop](https://hypercub3.github.io/Bookmarklets/Bookmarklets/crop.html) — Strip the document head and replace the body with your selected content.
- [Isolate Selection](https://hypercub3.github.io/Bookmarklets/Bookmarklets/isolate.html) — Put the selection in a centered column up to 800 pixels wide and try to preserve its styling. · Versions: Standard / Fit to selection
- [Element Isolator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/isolator.html) — Hover to inspect page elements, then click to keep a section using its XPath. · Versions: Standard / Keyboard controls
- [Remove Page Elements](https://hypercub3.github.io/Bookmarklets/Bookmarklets/remove-page-elements.html) — Click to hide page elements temporarily. Undo the last change or restore everything.
- [Invert Colors](https://hypercub3.github.io/Bookmarklets/Bookmarklets/invert-lightness.html) — Reverse the lightness of text, background and border colors throughout the page.
- [Zap Style](https://hypercub3.github.io/Bookmarklets/Bookmarklets/zap-style.html) — Disable the document’s stylesheets to see its underlying structure.
- [Linearize](https://hypercub3.github.io/Bookmarklets/Bookmarklets/linearize.html) — Stack table cells and columns vertically and hide embedded media.
- [PageEdit](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-edit.html) — Toggle text editing on the page or enable design mode for the whole document. · Versions: Standard / Design mode
- [PrintWhatYouLike](https://hypercub3.github.io/Bookmarklets/Bookmarklets/print-what-you-like.html) — Open the PrintWhatYouLike controls to edit a page before printing.
- [PrintFriendly](https://hypercub3.github.io/Bookmarklets/Bookmarklets/print-friendly.html) — Open PrintFriendly to prepare a simplified copy for printing.
- [Printliminator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/printliminator.html) — Load the Printliminator tool to remove unwanted elements before printing.
- [Simple Print](https://hypercub3.github.io/Bookmarklets/Bookmarklets/simple-print.html) — Pass the article URL to FiveFilters Simple Print for a letter-size PDF.
- [Liquid Page](https://hypercub3.github.io/Bookmarklets/Bookmarklets/liquid-page.html) — Load Liquid Page to rearrange page elements.
- [X-Ray Goggles](https://hypercub3.github.io/Bookmarklets/Bookmarklets/x-ray-goggles.html) — Open the X-Ray Goggles editor to inspect and change HTML on the page.
- [Clippable](https://hypercub3.github.io/Bookmarklets/Bookmarklets/clippable.html) — Load Brett Terpstra’s Clippable script and stylesheet to simplify an article for copying.
- [ClipR](https://hypercub3.github.io/Bookmarklets/Bookmarklets/clipr.html) — Point to a section or table to outline it in red, then click to keep it for printing.
- [Markdown Preview](https://hypercub3.github.io/Bookmarklets/Bookmarklets/markdown-preview.html) — Open a Marky preview of the current article in MultiMarkdown format.
- [dotEPUB](https://hypercub3.github.io/Bookmarklets/Bookmarklets/dotepub.html) — Convert a public article into an EPUB e-book with dotEPUB.

### Copy & extract

- [Copy as Markdown](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-as-markdown.html) — Copy selected text as Markdown with headings, links, lists, formatting and simple tables.
- [Copy as Plain Text](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-as-plain-text.html) — Copy selected text without formatting. Normalize spaces and keep line breaks.
- [Copy as HTML](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-as-html.html) — Copy the HTML source of a selection, including its links and inline formatting.
- [Copy Clean Text](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-clean-text.html) — Remove extra blank lines, redundant spaces, soft hyphens and stray invisible characters from selected text.
- [Copy Article](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-article.html) — Copy the main article as plain text while filtering out navigation, sidebars and other clutter.
- [Copy Image URLs](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-image-urls.html) — Copy unique web addresses for page images, one per line in page order.

### Images

- [Double Images](https://hypercub3.github.io/Bookmarklets/Bookmarklets/images-larger.html) — Double the width and height of every image on the page.
- [Halve Images](https://hypercub3.github.io/Bookmarklets/Bookmarklets/images-smaller.html) — Reduce each image on the page to half its current dimensions.
- [Blank Images](https://hypercub3.github.io/Bookmarklets/Bookmarklets/hide-images.html) — Blank out images while keeping the image elements.
- [Zap Images](https://hypercub3.github.io/Bookmarklets/Bookmarklets/zap-images.html) — Replace each image with its alternative text.
- [Get Images v4](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-picker.html) — Browse a grid of page images and check the ones whose URLs you want to collect.
- [ImgOps](https://hypercub3.github.io/Bookmarklets/Bookmarklets/imgops.html) — Load the ImgOps bookmarklet to choose a page image for further processing.

### Links & page details

- [Internal Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/internal-links.html) — Show a floating list of links whose hostname matches the current page.
- [List Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/list-links.html) — Open a numbered list of the page’s links in a separate window. Hover to see the original link text. · Versions: Standard / Compact · 400 × 600
- [Linked Page Previews](https://hypercub3.github.io/Bookmarklets/Bookmarklets/link-frames.html) — Open a window with a frame for each selected link, or for all links if none are selected. · Versions: Standard / All links
- [Page Info with Favicon](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-info-icon.html) — Show the title, URL, referrer, modification date and metadata alongside the site icon. · Versions: Standard / Tall pop-up / Pop-up · 800 × 600
- [Page Info](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-info.html) — Show the title, URL, referrer, modification date and metadata in a new window. · Versions: Standard / Tall pop-up / Pop-up · 800 × 600
- [Open in App](https://hypercub3.github.io/Bookmarklets/Bookmarklets/protocol.html) — Replace http or https with a custom URL scheme to hand the page to an installed app. · Versions: Standard / New tab / Current tab via window.open
- [Safari Bookmarklet Helper](https://hypercub3.github.io/Bookmarklets/Bookmarklets/safari-bookmarklets.html) — Highlight bookmarklet links and prefix their addresses with #removeme_ for manual installation in Safari.
- [Copy Title & URL](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-title-url.html) — Copy the page title and address as plain text and a formatted link.
- [Search Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/search-links.html) — Find links whose text or address contains a phrase and list them in a pop-up.
- [Link Accessibility Audit](https://hypercub3.github.io/Bookmarklets/Bookmarklets/link-audit.html) — Compare link text with accessible names, flag possible issues and highlight links on the page.
- [Open Selected Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/selected-links.html) — Count links in your selection and ask before opening them in separate windows.
- [Copy Selected Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-selected-links.html) — Copy unique links from selected text as URLs, Markdown, tab-separated text or HTML.
- [New Window Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/open-links-new.html) — Make clicked links open in a new window and try to keep focus on the current page.
- [Reuse Link Window](https://hypercub3.github.io/Bookmarklets/Bookmarklets/shared-window.html) — Route all existing links to a single reusable tab or window.
- [Remove Redirects](https://hypercub3.github.io/Bookmarklets/Bookmarklets/remove-redirects.html) — Look for embedded destination URLs and replace redirect links with those destinations.
- [Clean URL](https://hypercub3.github.io/Bookmarklets/Bookmarklets/clean-url.html) — Copy the current address without common tracking parameters. Optionally update the address bar.
- [Shorten with is.gd](https://hypercub3.github.io/Bookmarklets/Bookmarklets/isgd.html) — Send the current URL to is.gd to create a short link.

### Search & transcripts

- [Google Site Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/site-google.html) — Search the current hostname with Google. Selected text fills in the search box. · Versions: Standard / Same tab
- [Bing Site Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/site-bing.html) — Search the current hostname with Bing. Selected text fills in the search box. · Versions: Standard / Same tab
- [Yandex Site Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/site-yandex.html) — Search the current hostname with Yandex. Selected text fills in the search box. · Versions: Standard / Same tab
- [Yandex URL Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/yandex-url.html) — Search within the current URL path or limit the search to this exact address. · Versions: Standard / Exact URL / Path · same tab
- [Similar Pages](https://hypercub3.github.io/Bookmarklets/Bookmarklets/related.html) — Send the current URL to Google with the legacy related search operator. · Versions: Standard / Same tab / Legacy escaping · new tab / Legacy escaping · same tab
- [YouTubeToTranscript](https://hypercub3.github.io/Bookmarklets/Bookmarklets/youtube-transcript.html) — Open the current YouTube video in YouTubeToTranscript and request an English transcript.
- [Tactiq](https://hypercub3.github.io/Bookmarklets/Bookmarklets/tactiq.html) — Open the current YouTube video in Tactiq to look for a transcript.
- [Google Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/google-selection.html) — Search Google for the selected text or a phrase you enter. · Versions: Standard / English · 30 results
- [Bing Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bing-selection.html) — Search Bing for the selected words or type a query.
- [Dictionary.com](https://hypercub3.github.io/Bookmarklets/Bookmarklets/dictionary.html) — Look up the selected word or a word you enter at Dictionary.com.
- [Online Tools](https://hypercub3.github.io/Bookmarklets/Bookmarklets/online-tools.html) — Enter a search phrase and open Online Tools in a new tab.
- [Portable Freeware](https://hypercub3.github.io/Bookmarklets/Bookmarklets/portable-freeware.html) — Search The Portable Freeware Collection for an application.
- [RefSeek](https://hypercub3.github.io/Bookmarklets/Bookmarklets/refseek.html) — Look for academic resources using selected or typed words.
- [Wikipedia Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/wikipedia.html) — Run a full-text search on English Wikipedia.
- [SimilarSites](https://hypercub3.github.io/Bookmarklets/Bookmarklets/similar-sites.html) — Look up sites similar to the current domain on SimilarSites.
- [CamelCamelCamel](https://hypercub3.github.io/Bookmarklets/Bookmarklets/price-history.html) — Look up price history for an Amazon product or add price-history links next to Amazon links.
- [Google Translate](https://hypercub3.github.io/Bookmarklets/Bookmarklets/google-translate.html) — Add a Google Translate widget or translate selected text and whole pages into English. · Versions: Standard / Selection or page

### Save to Services
<!-- visible: yes -->

- [Raindrop.io](https://hypercub3.github.io/Bookmarklets/Bookmarklets/raindrop.html) — Save the current link to a Raindrop.io collection with its title filled in.
- [Instapaper](https://hypercub3.github.io/Bookmarklets/Bookmarklets/instapaper.html) — Send an article to your Instapaper reading list through AddToAny.
- [Offline Pages](https://hypercub3.github.io/Bookmarklets/Bookmarklets/offline-pages.html) — Queue the current page for offline reading in Offline Pages on iPhone or iPad.
- [Flip It](https://hypercub3.github.io/Bookmarklets/Bookmarklets/flipboard.html) — Add the current page to a Flipboard magazine through AddToAny.
- [Share on Facebook](https://hypercub3.github.io/Bookmarklets/Bookmarklets/facebook-share.html) — Open the Facebook sharing dialog for the current page.
- [Mix](https://hypercub3.github.io/Bookmarklets/Bookmarklets/mix.html) — Send the current page to Mix through AddToAny.
- [Evernote Clipper](https://hypercub3.github.io/Bookmarklets/Bookmarklets/evernote.html) — Save a link and its page title to Evernote through AddToAny.
- [Feedly](https://hypercub3.github.io/Bookmarklets/Bookmarklets/feedly.html) — Find an RSS or Atom feed on the current page and open it in Feedly.
- [AddToAny](https://hypercub3.github.io/Bookmarklets/Bookmarklets/addtoany.html) — Choose a sharing service for the current page from the AddToAny menu.
- [Gmail](https://hypercub3.github.io/Bookmarklets/Bookmarklets/gmail.html) — Draft a Gmail message with the page title, link and any selected text.
- [Outlook.com](https://hypercub3.github.io/Bookmarklets/Bookmarklets/outlook.html) — Draft an Outlook.com email with the current page link through AddToAny.
- [Reddit Submit](https://hypercub3.github.io/Bookmarklets/Bookmarklets/reddit-submit.html) — Start a Reddit link post with the current page title and URL.
- [Pinterest Pin It](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pinterest.html) — Choose an image on the page to save to a Pinterest board. Loads an external script.
- [WishList.com](https://hypercub3.github.io/Bookmarklets/Bookmarklets/wishlist-com.html) — Add the current product to a WishList.com list. Loads an external script.
- [Wishlistr](https://hypercub3.github.io/Bookmarklets/Bookmarklets/wishlistr.html) — Send the current link and selected product text to Wishlistr. Loads an external script.

### Web archives

- [Wayback History](https://hypercub3.github.io/Bookmarklets/Bookmarklets/wayback.html) — Look up earlier snapshots of the current URL in the Internet Archive. · Versions: Standard / Same tab / Same tab · escaped URL
- [Save to Wayback](https://hypercub3.github.io/Bookmarklets/Bookmarklets/wayback-save.html) — Open Save Page Now with the current address to request a new snapshot. · Versions: Standard / Same tab
- [Archive.ph History](https://hypercub3.github.io/Bookmarklets/Bookmarklets/archive-ph.html) — Look for archived copies of a page or go straight to its most recent snapshot. · Versions: Standard / Newest snapshot
- [Save to Archive.ph](https://hypercub3.github.io/Bookmarklets/Bookmarklets/archive-ph-save.html) — Pass the current address to the Archive.ph submission page.

### Timers & forms

- [Corner Timer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/corner-timer.html) — Start a floating stopwatch or switch to a countdown with a chime. Drag the timer anywhere.
- [Filled Form Bookmarklet Maker](https://hypercub3.github.io/Bookmarklets/Bookmarklets/filled_form_bookmarklet_maker.html) — Create a second bookmark that restores form values without submitting them. Avoid sensitive information.
- [Reveal Password Fields](https://hypercub3.github.io/Bookmarklets/Bookmarklets/reveal.html) — Show the contents of password fields as plain text on the current page.
- [Enable Form Autocomplete](https://hypercub3.github.io/Bookmarklets/Bookmarklets/remember-password.html) — Turn on existing autocomplete attributes and clear inline form submission handlers.

### Home screen

- [Custom Web Clip Icon](https://hypercub3.github.io/Bookmarklets/Bookmarklets/webclip.html) — Supply an image URL to add an Apple touch icon to the current page.
- [aHomeIcon](https://hypercub3.github.io/Bookmarklets/Bookmarklets/ahomeicon.html) — Send the current page title and URL to aHomeIcon to create a home screen icon.
- [Toggle Standalone Mode](https://hypercub3.github.io/Bookmarklets/Bookmarklets/standalone-toggle.html) — Switch mobile web app tags on or off and briefly display the new state. · Versions: Standard / Apple only
- [Enable Standalone Mode](https://hypercub3.github.io/Bookmarklets/Bookmarklets/standalone-enable.html) — Add Apple and standard mobile web app tags to request a standalone window. · Versions: Standard / Apple only / Apple only · console feedback
- [Disable Standalone Mode](https://hypercub3.github.io/Bookmarklets/Bookmarklets/standalone-disable.html) — Remove standalone mode tags before saving a new home screen shortcut. · Versions: Standard / Apple only / Apple only · console feedback

### Open in apps

- [Opener](https://hypercub3.github.io/Bookmarklets/Bookmarklets/opener.html) — Send the page URL to Opener to choose an app.
- [iCab](https://hypercub3.github.io/Bookmarklets/Bookmarklets/icab.html) — Open the current page in iCab using its web or webs scheme.
- [Google Chrome](https://hypercub3.github.io/Bookmarklets/Bookmarklets/chrome.html) — Open the page in Chrome with the googlechrome or googlechromes scheme.
- [Firefox](https://hypercub3.github.io/Bookmarklets/Bookmarklets/firefox.html) — Hand the current page address to Firefox using its app scheme.
- [Puffin Browser](https://hypercub3.github.io/Bookmarklets/Bookmarklets/puffin.html) — Pass the page to Puffin using the scheme matching HTTP or HTTPS.
- [Notebooks](https://hypercub3.github.io/Bookmarklets/Bookmarklets/notebooks.html) — Send the current page address and title to Notebooks. · Versions: Standard / Inbox
- [PDF Expert](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pdf-expert.html) — Open the page address in PDF Expert using its prefixed web URL.
- [ReaddleDocs](https://hypercub3.github.io/Bookmarklets/Bookmarklets/readdle-docs.html) — Pass the current page to ReaddleDocs using its prefixed web URL.
- [GoodReader](https://hypercub3.github.io/Bookmarklets/Bookmarklets/goodreader.html) — Send the current page URL to GoodReader. · Versions: Standard / First video
- [PDF Converter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pdf-converter.html) — Send the current page to PDF Converter using the pdf-prefixed web address.
- [PDF PROvider](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pdf-provider.html) — Open the page in PDF PROvider using its pdfpro scheme.
- [Wikipanion](https://hypercub3.github.io/Bookmarklets/Bookmarklets/wikipanion.html) — Pass a Wikipedia page to Wikipanion using its wiki scheme.
- [Downcast](https://hypercub3.github.io/Bookmarklets/Bookmarklets/downcast.html) — Send the current address to Downcast using its app scheme.

### Community shortcuts

- [Google Calculator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/google-tools.html) — Open the Google calculator, or choose a color picker or unit converter instead. · Versions: Standard / Color picker / Unit converter
- [Easy Timer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/easy-timer.html) — Enter a number of minutes to request a Google timer in a new tab.
- [Google Search Personalization](https://hypercub3.github.io/Bookmarklets/Bookmarklets/personalization.html) — Set the pws parameter to zero on the current Google search URL.
- [Text Anchor](https://hypercub3.github.io/Bookmarklets/Bookmarklets/text-anchor.html) — Enter a short passage to add a text fragment to the current address.
- [Simple Right-Click](https://hypercub3.github.io/Bookmarklets/Bookmarklets/right-click.html) — Clear the document’s mouse-down, mouse-up and context menu handlers.
- [Birthday Moon Phase](https://hypercub3.github.io/Bookmarklets/Bookmarklets/moon.html) — Look up a date in a lunar calendar on Lunaf or PhasesMoon. · Versions: Standard / PhasesMoon
- [Google Image Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-search.html) — Search for images or choose a Creative Commons, transparent image or video search. · Versions: Standard / Creative Commons images / Transparent images / Videos
- [You.com Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/you-search.html) — Enter a query and open You.com search results in a new tab.
- [BuiltWith Lookup](https://hypercub3.github.io/Bookmarklets/Bookmarklets/builtwith.html) — Send a public page address to BuiltWith to look up its technology stack.
- [GitHub HTML Preview](https://hypercub3.github.io/Bookmarklets/Bookmarklets/html-preview.html) — Preview a public GitHub HTML file through htmlpreview.github.io.
- [Download Page Images](https://hypercub3.github.io/Bookmarklets/Bookmarklets/download-images.html) — Request a download for each image element on the page.
- [Share via WhatsApp](https://hypercub3.github.io/Bookmarklets/Bookmarklets/whatsapp.html) — Open a WhatsApp draft containing the current page address.
- [File Type Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/file-search.html) — Enter a query and an extension such as PDF to narrow a Google search.
- [Find Free Icons](https://hypercub3.github.io/Bookmarklets/Bookmarklets/icons.html) — Search Iconfinder with its free price filter applied.

<!-- catalog:end -->

## Sources and versions

- Save to Services includes 15 tools adapted from the Add to bookmarklets export. Plus signs in that export identify add-to actions. They carry no recommendation rating. Wayback and Archive.ph remain under Web archives. The installers identify sharing destinations and external scripts. Offline Pages uses the installed app, and Instapaper uses AddToAny so the public copies contain no personal account identifiers.
- The Firefox import includes 79 scripts. Archive folders contribute five distinct additions, including two alternate versions. Dead, Old and Broken folders remain excluded. Existing bookmarklets were kept when the only differences were formatting, encoding, variable names or minor repairs.
- The four Readable presets apply the saved colors and typography locally. Some Firefox scripts use updated HTTPS addresses, selection handling or pop-up checks. App shortcuts require the matching app and URL scheme. Bookmarklets marked External script run third-party code on the active page.

- The original [installers](Bookmarklets/), [highlighter files](Highlighters/), [scrolling notes](Auto-Scroll%20v1-noalert%20bookmarklet-docs.md) and [site searches](Current%20Site%20Searches.md) are preserved. The [previous homepage](history/previous-index.html) and [original introduction](history/previous-README.md) are archived.
- Related versions share a menu. Under Key Features, each alternative links to its own [standalone installer](Versions/). Repeated source listings, encoded copies, incomplete drafts, color samples and saved conversation links are omitted. Complete, distinct scripts from development notes are included without private conversations. The installers contain the bookmarklet code. Use View raw bookmarklet code to inspect it.
- Community shortcuts adapt [hariprasd/cool-bookmarklets](https://github.com/hariprasd/cool-bookmarklets) under [CC0](credits/CC0.txt). Element Isolator comes from [DOM Mouse-Over Element Selection and Isolation](https://dzone.com/articles/dom-mouse-over-element-0). Original authors retain their respective rights.
- Installation copies use HTTPS where supported. Small repairs include a missing context-menu handler guard, empty-selection checks for cropping, quoted highlight terms, pastel match counts, the scrolling limit, and URL encoding for search and Archive.ph. Some archived versions and external services may no longer work. Use duplicate tabs for page editing and public addresses for archive services.
