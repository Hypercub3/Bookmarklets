# Bookmarklets

[Browse the collection and install a bookmarklet](https://hypercub3.github.io/Bookmarklets/)

A collection of bookmarklets made by me and forked from others. Thank you for the help, Gemini.

On desktop, drag the button from an installer to your bookmarks bar. On mobile, copy the code and replace a saved bookmark’s URL. Only run code you trust. A bookmarklet operates on the page you have open.

**My Favorites** shows the tools you star on the homepage. Click ☆ to add a gold ★ or click it again to remove it. Favorites are saved in this browser’s local storage by installer path. Clearing site data removes them.

**Recommended** shows my public picks, marked with a blue ★ or + in the catalog. Personal stars leave these recommendations unchanged. Use **All** to see both alongside the rest of the collection. Search and category filters work in all three views.

Within each category, personal favorites come first, followed by my ★ picks, my + picks and the remaining tools. Each group keeps its order from this file.

## Edit the catalog

**Hide a category** by putting `<!-- visible: no -->` on the line below its heading. Change `no` to `yes` to restore it. The change applies to the live catalog, search, recommendations and personal favorites. Installer links and saved stars stay intact. Run `node tools/sync.cjs` to update the offline copy too.

The homepage reads the list between the two catalog comments in this file. To change the order, move an entire bullet or a whole category, including its `###` heading. Use the same format to add an installer. The link must point to an HTML file in `Bookmarklets/`. The title, recommendation marker, description and optional version list are all editable here. Use plain text for headings and descriptions.

```md
### Category name
- [★ Tool name](https://hypercub3.github.io/Bookmarklets/Bookmarklets/tool.html) — What it does.
```

Start the link title with ★ or + to recommend a tool, or omit the marker for a regular entry. A leading ⭐ also counts as ★. A plus inside a name has no effect. Commit to main and wait for Pages to deploy. No build or separate sorting file is needed. Keep `.nojekyll` in the root so the browser can read the Markdown directly. For a local preview, run `python -m http.server 8000` from the repository root and visit http://localhost:8000/. Opening index.html directly shows the bundled copy. To refresh that offline copy or apply design changes from `assets/install.css` and `assets/install.js` to the standalone installers, run `node tools/sync.cjs`. When adding alternatives, keep the menu in order and add their descriptions to `tools/versions.json`. Check all entries with `node tests/catalog.cjs`.

<!-- catalog:start -->

### Reading & navigation
- [Reading Breadcrumbs](https://hypercub3.github.io/Bookmarklets/Bookmarklets/reading-breadcrumbs.html) — Follow the current heading path as you scroll and select a heading to return to its section.
- [Paragraph Numbers](https://hypercub3.github.io/Bookmarklets/Bookmarklets/paragraph-numbers.html) — Temporarily number visible paragraphs and jump to a paragraph by number.
- [Bionic Reading](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bionic-reading.html) — Emphasize the beginning of each word in the article and adjust the length and weight of the bold text.
- [Speed Reader](https://hypercub3.github.io/Bookmarklets/Bookmarklets/speed-reader.html) — Read selected text or the main article one to six words at a time at an adjustable speed.
- [Pin a Passage](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pin-a-passage.html) — Keep selected text in a movable panel while you read elsewhere on the page.
- [Section Reading Time](https://hypercub3.github.io/Bookmarklets/Bookmarklets/section-reading-time.html) — See estimated reading times beside headings at your preferred words per minute, with or without subsections.
- [Keyboard Navigation](https://hypercub3.github.io/Bookmarklets/Bookmarklets/keyboard-navigation.html) — Jump between paragraphs, headings, images and tables using keyboard shortcuts or on-screen buttons.
- [Page Minimap](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-minimap.html) — Jump through a long page using a miniature map of text, headings and images with a draggable viewport.
- [Page Checklist](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-checklist.html) — Add checkboxes to a numbered or bulleted list, track progress and optionally remember it on this site.
- [Side-by-Side Reader](https://hypercub3.github.io/Bookmarklets/Bookmarklets/side-by-side-reader.html) — Compare two sections or selected passages in independently scrolling reading panes.
- [Reading Progress](https://hypercub3.github.io/Bookmarklets/Bookmarklets/reading-progress.html) — Show a slim progress bar and percentage as you scroll down the page.
- [Reading Time](https://hypercub3.github.io/Bookmarklets/Bookmarklets/reading-time.html) — Estimate total and remaining reading time at your preferred words per minute.
- [Reading Ruler](https://hypercub3.github.io/Bookmarklets/Bookmarklets/reading-ruler.html) — Follow a line of text with a movable clear strip that dims the page above and below.
- [Focus Paragraph](https://hypercub3.github.io/Bookmarklets/Bookmarklets/focus-paragraph.html) — Dim surrounding paragraphs and follow the paragraph you point to or tap.
- [Paced Auto-Scroll](https://hypercub3.github.io/Bookmarklets/Bookmarklets/paced-auto-scroll.html) — Scroll continuously at an adjustable reading speed with pause and resume.
- [Back to Previous Position](https://hypercub3.github.io/Bookmarklets/Bookmarklets/back-to-previous-position.html) — Jump between the last two places you stopped scrolling on a page.
- [Footnote Preview](https://hypercub3.github.io/Bookmarklets/Bookmarklets/footnote-preview.html) — Read linked footnotes in a floating preview without leaving your place.
- [Typography Controls](https://hypercub3.github.io/Bookmarklets/Bookmarklets/typography-controls.html) — Adjust the font, size, line height, paragraph spacing and column width while reading.
- [Heading Map](https://hypercub3.github.io/Bookmarklets/Bookmarklets/heading-map-bookmarklet-install.html) — Navigate headings with an outline or breadcrumbs, inspect the structure or count section words. · Versions: Collapsible outline / Heading Inspector / Reading breadcrumbs / Section word counts
- [Save Reading Position](https://hypercub3.github.io/Bookmarklets/Bookmarklets/save-reading-position.html) — Save your place manually or let Silent remember where you stop reading. · Versions: Standard / Silent
- [Page Bookmarks](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-bookmarks.html) — Save several named places on one page and jump between them.
- [Collapse by Heading](https://hypercub3.github.io/Bookmarklets/Bookmarklets/collapse-by-heading.html) — Fold and reopen sections under headings, individually or all at once.
- [Text to Speech](https://hypercub3.github.io/Bookmarklets/Bookmarklets/text-to-speech.html) — Listen to selected text or the main article with adjustable voice and speed.
- [Page Change Detector](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-change-detector.html) — Compare visible page text with a saved snapshot of the page or a section, with optional exclusions. · Versions: Whole page / Monitor selected section / Ignore specified elements
- [Sticky Notes](https://hypercub3.github.io/Bookmarklets/Bookmarklets/sticky-notes.html) — Write, color and resize sticky notes. Run again to reopen them on your next visit.
- [+ Auto-Scroll](https://hypercub3.github.io/Bookmarklets/Bookmarklets/auto-scroll.html) — Scroll down 500 pixels at a time while a long page loads more results. Run again to stop. · Versions: Standard / Stop button · quiet / Stop button · show summary / Stop button · 200 px
- [Expand & Collapse](https://hypercub3.github.io/Bookmarklets/Bookmarklets/expand-collapse.html) — Toggle disclosure panels, dropdowns and accordion buttons across the page.
- [Readable](https://hypercub3.github.io/Bookmarklets/Bookmarklets/readable.html) — Read the main article in dark text on gray. Choose from four color presets. · Versions: Standard / Blue on charcoal / Black on green / Blue on black
- [WikiReader](https://hypercub3.github.io/Bookmarklets/Bookmarklets/wiki-reader.html) — Apply a reading stylesheet to wiki tables, galleries, image captions and differences between revisions.
- [Jump to Bottom](https://hypercub3.github.io/Bookmarklets/Bookmarklets/jump-bottom.html) — Scroll to the end of the current document.
- [Site Root](https://hypercub3.github.io/Bookmarklets/Bookmarklets/site-root.html) — Go to the root path of the current website.
- [Up One Level](https://hypercub3.github.io/Bookmarklets/Bookmarklets/parent-path.html) — Move to the parent directory of the current page.
- [PageZipper](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pagezipper.html) — Load PageZipper to join successive pages into one scrolling view.
- [Pop Out](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pop-out.html) — Open this page in a separate 1000 × 700 window.

### Highlighting
- [Highlight by Pattern](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-by-pattern.html) — Highlight text with a regular expression or a preset for email addresses, dates, measurements, prices or identifiers.
- [Highlight Numbers](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-numbers.html) — Color-code percentages, currencies, measurements and other numbers on the page.
- [Highlight by Frequency](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-by-frequency.html) — Highlight repeated words in deeper shades of orange as their frequency increases.
- [Highlight Between Terms](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-between-terms.html) — Mark text between two words or phrases, with an option to include the start and end text.
- [Highlight Review Mode](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-review-mode.html) — Hide highlighted passages for self-testing and reveal them one at a time by clicking or tapping.
- [Highlight Overlap](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-overlap.html) — Color paragraphs according to how many distinct search terms they contain.
- [★ Translucent Highlighter · HSLA](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-hsla.html) — Mark every match with a transparent color on light or dark pages. Repeat a term to change its color. · Versions: Standard / With console logging
- [★ Pastel Highlighter · HSL](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-hsl.html) — Give each search a random pastel background and set matching text to black.
- [Adaptive Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-adaptive.html) — Check the background at your selection and choose a matching light or dark palette. · Versions: Standard / Early build · keep selection / Early build · simple
- [Simple Highlighters](https://hypercub3.github.io/Bookmarklets/Bookmarklets/simple-highlighters.html) — Highlight a selection or a typed phrase in yellow, green, blue, red or gray. Choose one color or install the five-color menu. · Versions: 🟨 Yellow / 🟩 Green / 🟦 Blue / 🟥 Red / ⬜ Gray / 🌈 Combined v2.0
- [Material Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/material.html) — Switch between ten pairs of Material colors according to the page background. · Versions: Standard / Early Material build
- [Black Text Palettes](https://hypercub3.github.io/Bookmarklets/Bookmarklets/black-palettes.html) — Shuffle a palette of background colors while keeping the highlighted text black. · Versions: Palette 2 · no grays / Original large palette
- [Highlight Navigator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-navigator.html) — Browse a list that updates as you highlight. Jump between matches, hide, recolor or remove them.
- [Clear Highlights](https://hypercub3.github.io/Bookmarklets/Bookmarklets/clear-highlights.html) — Remove labeled highlights without reloading the page or deleting saved passages.
- [Highlight Selection Only](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-selection-only.html) — Highlight only the passage you select, even when it occurs elsewhere.
- [Persistent Highlighter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/persistent-highlighter.html) — Save passages with colors and notes on this site, review them or transfer them using a JSON backup. · Versions: Standard / Floating palette / Review mode / Import and export saved passages
- [Highlight Heatmap](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-heatmap.html) — Show clickable colored markers along the right edge at highlighted passages.
- [Highlight Paragraphs](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-paragraphs.html) — Highlight entire paragraphs containing selected or entered text.
- [Highlight Sentences](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-sentences.html) — Highlight complete sentences containing selected or entered text.
- [Highlight by Category](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-by-category.html) — Assign words and phrases to four color-coded groups and highlight their matches.
- [Highlight Differences](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-differences.html) — Compare two selected passages and mark differences in red and green.
- [Highlight Recent Dates](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-recent-dates.html) — Highlight dates within a chosen number of days ending today.
- [Focus on Highlights](https://hypercub3.github.io/Bookmarklets/Bookmarklets/focus-on-highlights.html) — Dim or hide paragraphs without highlights and restore them when you close the panel.
- [Recolor All Highlights](https://hypercub3.github.io/Bookmarklets/Bookmarklets/recolor-all-highlights.html) — Give each highlighted term a coordinated pastel color with dark text.
- [Export Highlights](https://hypercub3.github.io/Bookmarklets/Bookmarklets/export-highlights.html) — Download marked passages in page order as Markdown, HTML, JSON or plain text.

### Display & editing
- [Font Inspector](https://hypercub3.github.io/Bookmarklets/Bookmarklets/font-inspector.html) — Click text to inspect its computed font family, size, weight, spacing and colors and copy the CSS.
- [Color Palette Extractor](https://hypercub3.github.io/Bookmarklets/Bookmarklets/color-palette-extractor.html) — Rank text, background and border colors by the number of page elements using each color and copy hex values.
- [Contrast Inspector](https://hypercub3.github.io/Bookmarklets/Bookmarklets/contrast-inspector.html) — Select text or pick an element to estimate foreground and background contrast and check AA and AAA text thresholds.
- [Hide Repeated Elements](https://hypercub3.github.io/Bookmarklets/Bookmarklets/hide-repeated-elements.html) — Pick an element, preview similar items on the page and hide the matching group temporarily.
- [Distraction-Free Mode](https://hypercub3.github.io/Bookmarklets/Bookmarklets/distraction-free-mode.html) — Read the article in a separate view with adjustable fonts, spacing, column width and reading colors.
- [Screenshot Preparation](https://hypercub3.github.io/Bookmarklets/Bookmarklets/screenshot-preparation.html) — Temporarily hide floating controls and scrollbars, pause CSS animations and mask text or elements for a screenshot.
- [Unlock Text Selection & Paste](https://hypercub3.github.io/Bookmarklets/Bookmarklets/unlock-text-selection-and-paste.html) — Re-enable blocked text selection, copying and pasting in restricted pages and form fields.
- [Page Ruler & Element Measurer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-ruler-and-element-measurer.html) — Drag to measure pixel distances or hover and pin elements to inspect dimensions, padding, margins and gaps.
- [Selective Redaction](https://hypercub3.github.io/Bookmarklets/Bookmarklets/selective-redaction.html) — Temporarily cover selected text, images or page elements with black rectangles for screenshots or printing.
- [Remove Sticky Elements](https://hypercub3.github.io/Bookmarklets/Bookmarklets/remove-sticky-elements.html) — Temporarily hide fixed and sticky headers, footers and floating widgets.
- [Restore Scrolling](https://hypercub3.github.io/Bookmarklets/Bookmarklets/restore-scrolling.html) — Re-enable page scrolling when the document remains locked.
- [Stop Animations](https://hypercub3.github.io/Bookmarklets/Bookmarklets/stop-animations.html) — Pause CSS animations and playing videos and disable transitions while you read.
- [Wide Mode](https://hypercub3.github.io/Bookmarklets/Bookmarklets/wide-mode.html) — Widen a narrow reading column with an adjustable maximum width.
- [Narrow Mode](https://hypercub3.github.io/Bookmarklets/Bookmarklets/narrow-mode.html) — Center the reading column and adjust its maximum width in character units.
- [Custom Color Mode](https://hypercub3.github.io/Bookmarklets/Bookmarklets/custom-color-mode.html) — Choose text, background, link and visited-link colors with a text contrast estimate.
- [Freeze Page](https://hypercub3.github.io/Bookmarklets/Bookmarklets/freeze-page.html) — Pause supported media and animations and hold the page in place for inspection.
- [Desktop View](https://hypercub3.github.io/Bookmarklets/Bookmarklets/desktop-view.html) — Try the desktop address of a mobile page. If the address stays the same, request a 1280-pixel layout.
- [Mobile View](https://hypercub3.github.io/Bookmarklets/Bookmarklets/mobile-view.html) — Try the site’s mobile link or mobile view setting. Otherwise open a narrow window on desktop or reset the viewport on a phone.
- [Zoom In](https://hypercub3.github.io/Bookmarklets/Bookmarklets/zoom-in.html) — Enlarge the page by 20% each time you use the bookmark.
- [Text Size](https://hypercub3.github.io/Bookmarklets/Bookmarklets/larger-type.html) — Increase or decrease text size in two-pixel steps. · Versions: Larger text / Smaller text
- [+ Dark Mode Toggle](https://hypercub3.github.io/Bookmarklets/Bookmarklets/dark-mode.html) — Invert the page and rotate hues while compensating for images, videos and other media.
- [Smart Invert](https://hypercub3.github.io/Bookmarklets/Bookmarklets/invert.html) — Invert page colors while keeping most pictures and videos in their original colors. · Versions: Standard / Original · one-way
- [Black Background](https://hypercub3.github.io/Bookmarklets/Bookmarklets/darken.html) — Force gray text on a black background with distinct colors for links and visited links. · Versions: Standard / Stylesheet toggle / Legacy · one-way
- [Page Crop](https://hypercub3.github.io/Bookmarklets/Bookmarklets/crop-style.html) — Keep just the selected content for printing, with or without page styles. · Versions: With styles / Plain crop
- [Isolate Selection](https://hypercub3.github.io/Bookmarklets/Bookmarklets/isolate.html) — Put the selection in a centered column up to 800 pixels wide and try to preserve its styling. · Versions: Standard / Fit to selection
- [Element Isolator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/isolator.html) — Hover to inspect page elements, then click to keep a section using its XPath. · Versions: Standard / Keyboard controls
- [Remove Page Elements](https://hypercub3.github.io/Bookmarklets/Bookmarklets/remove-page-elements.html) — Click to hide page elements temporarily. Undo the last change or restore everything.
- [Invert Colors](https://hypercub3.github.io/Bookmarklets/Bookmarklets/invert-lightness.html) — Reverse the lightness of text, background and border colors throughout the page.
- [Zap Style](https://hypercub3.github.io/Bookmarklets/Bookmarklets/zap-style.html) — Disable the document’s stylesheets to see its underlying structure.
- [Linearize](https://hypercub3.github.io/Bookmarklets/Bookmarklets/linearize.html) — Stack table cells and columns vertically and hide embedded media.
- [PageEdit](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-edit.html) — Toggle text editing on the page or enable design mode for the whole document. · Versions: Standard / Design mode
- [Liquid Page](https://hypercub3.github.io/Bookmarklets/Bookmarklets/liquid-page.html) — Load Liquid Page to rearrange page elements.
- [X-Ray Goggles](https://hypercub3.github.io/Bookmarklets/Bookmarklets/x-ray-goggles.html) — Open the X-Ray Goggles editor to inspect and change HTML on the page.
- [Markdown Preview](https://hypercub3.github.io/Bookmarklets/Bookmarklets/markdown-preview.html) — Open a Marky preview of the current article in MultiMarkdown format.

### Copy, print & export
- [Copy Multiple Selections](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-multiple-selections.html) — Collect separate passages from one page, reorder them and copy them together.
- [Copy as Rich Text](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-as-rich-text.html) — Copy selected text with headings, emphasis, lists, tables and links for pasting into a formatted document.
- [Repair Line Breaks](https://hypercub3.github.io/Bookmarklets/Bookmarklets/repair-line-breaks.html) — Rejoin hard-wrapped lines in selected or pasted text and optionally remove hyphens that split words.
- [Copy as Checklist](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-as-checklist.html) — Copy selected list items or lines of text as Markdown checkboxes, keeping nested items and checked states.
- [Export Article as HTML](https://hypercub3.github.io/Bookmarklets/Bookmarklets/export-article-as-html.html) — Download a simplified, self-contained HTML reading copy of an article, a page or a selected passage.
- [Extract Lists](https://hypercub3.github.io/Bookmarklets/Bookmarklets/extract-lists.html) — Collect numbered and bulleted lists with their nesting intact. Copy one list or all of them.
- [Print with Annotations](https://hypercub3.github.io/Bookmarklets/Bookmarklets/print-with-annotations.html) — Print a simplified page with numbered highlights and optional notes from Persistent Highlighter and Sticky Notes.
- [Print Layout Controls](https://hypercub3.github.io/Bookmarklets/Bookmarklets/print-layout-controls.html) — Set print margins, text size, line spacing, columns and page breaks before printing or saving a PDF.
- [Table Explorer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/table-explorer.html) — Sort and filter an HTML table under fixed headings and download the matching rows as CSV.
- [Extract Repeating Items](https://hypercub3.github.io/Bookmarklets/Bookmarklets/extract-repeating-items.html) — Click a repeated item, preview similar entries and export titles, links, images and text as CSV.
- [Copy for AI](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-for-ai.html) — Prepare article text and source details as editable Markdown with an estimated token count, entirely in your browser.
- [Copy Quote with Source](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-quote-with-source.html) — Copy a selected quotation with its page title, URL, author and publication date when available.
- [Copy Markdown Link](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-markdown-link.html) — Copy a Markdown link using the current page title and address.
- [Copy All Headings](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-all-headings.html) — Copy visible page headings as a nested Markdown outline.
- [Copy All Code Blocks](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-all-code-blocks.html) — Collect visible code blocks in one Markdown document with code fences.
- [Copy Table](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-table.html) — Copy tables as spreadsheet text, CSV, Markdown or JSON. · Versions: Tab-separated text / CSV / Markdown table / JSON
- [Extract Email Addresses](https://hypercub3.github.io/Bookmarklets/Bookmarklets/extract-email-addresses.html) — List unique email addresses found in visible page text.
- [Extract File Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/extract-file-links.html) — Find, filter and export links to PDFs, archives, documents and other downloads.
- [Copy Page Metadata](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-page-metadata.html) — Copy the page title, author, publication date, description, canonical URL and current address.
- [Copy Selection](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-as-markdown.html) — Copy selected content as Markdown, plain text or HTML. · Versions: Markdown / Plain text / HTML
- [Copy Clean Text](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-clean-text.html) — Clean selected text, repair hard line breaks or remove hyphenation from split words. · Versions: Standard / Repair line breaks / Remove hyphenation
- [Copy Article](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-article.html) — Copy the main article as plain text while filtering out navigation, sidebars and other clutter.
- [Copy Image URLs](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-image-urls.html) — Copy unique web addresses for page images, one per line in page order.
- [Print Links as Footnotes](https://hypercub3.github.io/Bookmarklets/Bookmarklets/print-links-as-footnotes.html) — Number web links in the print layout and append a list of unique destinations.
- [Print Without Images](https://hypercub3.github.io/Bookmarklets/Bookmarklets/print-without-images.html) — Hide images, background images and embedded media in the print layout.
- [Print Selected Sections](https://hypercub3.github.io/Bookmarklets/Bookmarklets/print-selected-sections.html) — Combine separate text selections and page blocks in one preview to print or save as a PDF.
- [PrintWhatYouLike](https://hypercub3.github.io/Bookmarklets/Bookmarklets/print-what-you-like.html) — Open the PrintWhatYouLike controls to edit a page before printing.
- [PrintFriendly](https://hypercub3.github.io/Bookmarklets/Bookmarklets/print-friendly.html) — Open PrintFriendly to prepare a simplified copy for printing.
- [Printliminator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/printliminator.html) — Load the Printliminator tool to remove unwanted elements before printing.
- [Simple Print](https://hypercub3.github.io/Bookmarklets/Bookmarklets/simple-print.html) — Pass the article URL to FiveFilters Simple Print for a letter-size PDF.
- [Clippable](https://hypercub3.github.io/Bookmarklets/Bookmarklets/clippable.html) — Load Brett Terpstra’s Clippable script and stylesheet to simplify an article for copying.
- [ClipR](https://hypercub3.github.io/Bookmarklets/Bookmarklets/clipr.html) — Point to a section or table to outline it in red, then click to keep it for printing.
- [dotEPUB](https://hypercub3.github.io/Bookmarklets/Bookmarklets/dotepub.html) — Convert a public article into an EPUB e-book with dotEPUB.

### Images
- [Image Slideshow](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-slideshow.html) — Play loaded page images as a slideshow with adjustable timing, transitions and full-screen viewing.
- [Image Sequence Viewer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-sequence-viewer.html) — Choose page images and read them in one continuous vertical strip.
- [Image Ruler](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-ruler.html) — Measure distances and rectangular areas in the original pixel dimensions of a loaded image.
- [Image Annotation](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-annotation.html) — Draw arrows, circles, boxes and labels on a page image and save a PNG where permitted.
- [Image Dimensions Comparator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-dimensions-comparator.html) — Sort images by intrinsic size, displayed size or scaling percentage and locate them on the page.
- [Image Viewer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-viewer.html) — Magnify a page image or change the background behind transparent pixels. · Versions: Image Magnifier / Image Background Switcher
- [Image Comparison](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-comparison.html) — Compare two images side by side, with a divider, by blending or by difference.
- [Image Contact Sheet](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-contact-sheet.html) — Print a thumbnail grid with filenames and intrinsic dimensions.
- [Image Colors](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-colors.html) — Copy a pixel color or build a palette of dominant colors. · Versions: Image Color Picker / Image Color Palette
- [Image Appearance](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-appearance.html) — Adjust colors and sharpness or rotate and flip an image temporarily. · Versions: Image Adjustments / Image Rotation
- [Image Export](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-export.html) — Convert, resize or crop an image and save the result. · Versions: Image Converter / Image Resizer / Image Cropper
- [Image Details](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-details.html) — Inspect image files or overlay dimensions and alternative text. · Versions: Image Information / Image Resolution Overlay / Image Alt Text Viewer
- [Image Diagnostics](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-diagnostics.html) — Find duplicate images or locate failed loads. · Versions: Duplicate Image Finder / Broken Image Finder
- [Image Sources](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-sources.html) — Explore responsive image sources or click images to collect their URLs. · Versions: Show Full Resolution Images / Image URL Copier
- [SVG Extractor](https://hypercub3.github.io/Bookmarklets/Bookmarklets/svg-extractor.html) — Preview and save a sanitized copy of an inline SVG graphic.
- [Advanced Image Gallery](https://hypercub3.github.io/Bookmarklets/Bookmarklets/advanced-image-gallery.html) — Filter and sort page images by resolution, shape, format and available byte size.
- [Image Inspector](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-inspector.html) — Browse page images with intrinsic and displayed dimensions, estimated format and source URL.
- [Image Gallery](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-gallery.html) — Browse unique page images manually, as an automatic slideshow or in a continuous vertical view. · Versions: Lightbox / Automatic slideshow / Continuous vertical viewer
- [Largest Image](https://hypercub3.github.io/Bookmarklets/Bookmarklets/largest-image.html) — Open the loaded image with the largest intrinsic pixel area in a new tab.
- [Background Image Finder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/background-image-finder.html) — Browse CSS background image URLs and locate the elements that use them.
- [Image Filter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-filter.html) — Temporarily hide loaded images below a minimum width or height.
- [Resize Images](https://hypercub3.github.io/Bookmarklets/Bookmarklets/images-larger.html) — Double or halve the dimensions of images on the page. · Versions: Double images / Halve images
- [Blank Images](https://hypercub3.github.io/Bookmarklets/Bookmarklets/hide-images.html) — Blank out images while keeping the image elements.
- [Zap Images](https://hypercub3.github.io/Bookmarklets/Bookmarklets/zap-images.html) — Replace each image with its alternative text.
- [Get Images v4](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-picker.html) — Browse a grid of page images and check the ones whose URLs you want to collect.
- [ImgOps](https://hypercub3.github.io/Bookmarklets/Bookmarklets/imgops.html) — Load the ImgOps bookmarklet to choose a page image for further processing.
- [Google Image Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/image-search.html) — Search for images or choose a Creative Commons, transparent image or video search. · Versions: Standard / Creative Commons images / Transparent images / Videos
- [Download Page Images](https://hypercub3.github.io/Bookmarklets/Bookmarklets/download-images.html) — Request a download for each image element on the page.
- [Find Free Icons](https://hypercub3.github.io/Bookmarklets/Bookmarklets/icons.html) — Search Iconfinder with its free price filter applied.

### Media
- [Video Chapters](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-chapters.html) — Find chapter times in page text and timestamp links and jump to them in a video.
- [Video Notes](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-notes.html) — Write timestamped video notes and export them as Markdown with playback links on supported pages.
- [Audio Equalizer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/audio-equalizer.html) — Adjust five frequency bands or use a speech, bass or treble preset for a compatible audio or video player.
- [Searchable Video Transcript](https://hypercub3.github.io/Bookmarklets/Bookmarklets/searchable-video-transcript.html) — Search readable video captions, follow playback and choose a line to jump to its timestamp.
- [Video Navigation](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-navigation.html) — Step through a video by estimated frames or jump by seconds. · Versions: Video Frame Stepper / Video Seek Controls
- [Video Bookmarks](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-bookmarks.html) — Save named timestamps or repeating sections for a video. · Versions: Video Bookmarks / Video Loop Manager
- [Video Contact Sheet](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-contact-sheet.html) — Create a printable grid of evenly spaced video frames with timestamps.
- [Video Appearance](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-appearance.html) — Adjust zoom, position, colors, rotation or aspect ratio. · Versions: Video Zoom & Pan / Video Adjustments / Video Rotation / Video Aspect Ratio
- [Video Viewing Modes](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-viewing-modes.html) — Enlarge the player, dim the page or hide the picture. · Versions: Video Theater Mode / Lights Out / Audio Only
- [Video Information](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-information.html) — View live playback statistics or estimate remaining time at the current speed. · Versions: Video Information / Video Remaining Time
- [Video Sleep Timer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-sleep-timer.html) — Pause the chosen video after a specified number of minutes.
- [Subtitles](https://hypercub3.github.io/Bookmarklets/Bookmarklets/subtitles.html) — Restyle, export or search readable captions, or display two tracks together. · Versions: Subtitle Controls / Subtitle Extractor / Searchable transcript / Dual-language captions
- [Media Control Panel](https://hypercub3.github.io/Bookmarklets/Bookmarklets/media-control-panel.html) — Control several players, mute them together or locate their sources. · Versions: Media Control Panel / Mute All Media / Media Finder
- [Video Speed Controller](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-speed-controller.html) — Set the selected video speed with presets or steps of 0.05×.
- [Video Loop A-B](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-loop-a-b.html) — Repeat a section of a video between two times you choose.
- [Video Controls](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-controls.html) — Show the browser’s native controls on videos in the current document.
- [Picture-in-Picture](https://hypercub3.github.io/Bookmarklets/Bookmarklets/picture-in-picture.html) — Move a supported video into a floating window.
- [Copy Video Timestamp](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-video-timestamp.html) — Copy a link to the current second on YouTube, Vimeo or a direct video page.
- [Pause All Media](https://hypercub3.github.io/Bookmarklets/Bookmarklets/pause-all-media.html) — Pause playing audio and video in the current document.
- [Video Frame Capture](https://hypercub3.github.io/Bookmarklets/Bookmarklets/video-frame-capture.html) — Save the current frame of a permitted video as a PNG at its original dimensions.

### Links & page details
- [Link Domain Summary](https://hypercub3.github.io/Bookmarklets/Bookmarklets/link-domain-summary.html) — Group outbound web links by hostname and expand each group to see destinations and counts.
- [Duplicate Link Finder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/duplicate-link-finder.html) — Find repeated web addresses, compare their link text and locate each occurrence on the page.
- [Broken Anchor Finder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/broken-anchor-finder.html) — Find same-page links to missing section IDs and named anchors and locate the links on the page.
- [URL Parameter Editor](https://hypercub3.github.io/Bookmarklets/Bookmarklets/url-parameter-editor.html) — Edit, remove and copy query parameters in decoded or encoded form while preserving repeated names and their order.
- [Link Numbering](https://hypercub3.github.io/Bookmarklets/Bookmarklets/link-numbering.html) — Number visible web links on the page and enter a number to locate or open its destination.
- [Favicon Finder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/favicon-finder.html) — Preview declared favicons, Apple touch icons and web app icons with their sizes and download links.
- [Social Preview](https://hypercub3.github.io/Bookmarklets/Bookmarklets/social-preview.html) — Preview a shared link using the page’s Open Graph and X or Twitter Card metadata.
- [Structured Data Viewer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/structured-data-viewer.html) — Explore embedded JSON-LD as an expandable tree and copy individual objects, arrays or their paths.
- [Section Anchor Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/section-anchor-links.html) — Show clickable # badges next to headings and elements with IDs to copy direct fragment links.
- [Structured Data Inspector](https://hypercub3.github.io/Bookmarklets/Bookmarklets/structured-data-inspector.html) — Inspect JSON-LD schemas, Open Graph tags, Twitter Cards, meta tags and microdata in a collapsible panel.
- [Internal Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/internal-links.html) — Show a floating list of links whose hostname matches the current page.
- [List Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/list-links.html) — Open a numbered list of the page’s links in a separate window. Hover to see the original link text. · Versions: Standard / Compact · 400 × 600
- [Linked Page Previews](https://hypercub3.github.io/Bookmarklets/Bookmarklets/link-frames.html) — Open a window with a frame for each selected link, or for all links if none are selected. · Versions: Standard / All links
- [Page Info](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-info.html) — Show the site favicon, page title, URL, referrer, last modified date and metadata. · Versions: New tab or window / Pop-up · 800 px wide / Pop-up · 800 × 600
- [Copy Title & URL](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-title-url.html) — Copy the page title and address as plain text and a formatted link.
- [Search Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/search-links.html) — Find links whose text or address contains a phrase and list them in a pop-up.
- [Link Accessibility Audit](https://hypercub3.github.io/Bookmarklets/Bookmarklets/link-audit.html) — Compare link text with accessible names, flag possible issues and highlight links on the page.
- [Open Selected Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/selected-links.html) — Count links in your selection and ask before opening them in separate windows.
- [Copy Selected Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/copy-selected-links.html) — Copy unique links from selected text as URLs, Markdown, tab-separated text or HTML.
- [New Window Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/open-links-new.html) — Make clicked links open in a new window and try to keep focus on the current page.
- [Reuse Link Window](https://hypercub3.github.io/Bookmarklets/Bookmarklets/shared-window.html) — Route all existing links to a single reusable tab or window.
- [Remove Redirects](https://hypercub3.github.io/Bookmarklets/Bookmarklets/remove-redirects.html) — Look for embedded destination URLs and replace redirect links with those destinations.
- [Clean URL](https://hypercub3.github.io/Bookmarklets/Bookmarklets/clean-url.html) — Copy the current address without common tracking parameters. Optionally update the address bar.
- [Clean All Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/clean-all-links.html) — Remove common tracking parameters from links on the page.
- [URL Editor](https://hypercub3.github.io/Bookmarklets/Bookmarklets/url-editor.html) — Edit the protocol, host, path, query parameters and fragment of the current URL.
- [Canonical URL](https://hypercub3.github.io/Bookmarklets/Bookmarklets/canonical-url.html) — View, copy or visit the canonical address declared by the page.
- [External Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/external-links.html) — List unique web links to other hostnames, including subdomains.
- [Link Collector](https://hypercub3.github.io/Bookmarklets/Bookmarklets/link-collector.html) — Filter, select and export unique web links from the page.
- [Highlight External Links](https://hypercub3.github.io/Bookmarklets/Bookmarklets/highlight-external-links.html) — Color-code external, internal, email and download links.
- [Reveal Link Destinations](https://hypercub3.github.io/Bookmarklets/Bookmarklets/reveal-link-destinations.html) — Show full web, email and phone addresses beside links.
- [RSS Feed Finder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/rss-feed-finder.html) — Find and copy declared RSS, Atom and JSON Feed addresses.
- [QR Code Generator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/qr-code-generator.html) — Generate a QR code locally from the page URL, a selection or custom text and save it as a PNG. · Versions: Current URL / Selected text / Custom text
- [URL Incrementer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/url-incrementer.html) — Increase or decrease a number in the URL and preview the next address.
- [Shorten with is.gd](https://hypercub3.github.io/Bookmarklets/Bookmarklets/isgd.html) — Send the current URL to is.gd to create a short link.
- [Text Anchor](https://hypercub3.github.io/Bookmarklets/Bookmarklets/text-anchor.html) — Enter a short passage to add a text fragment to the current address. · Versions: Enter text / Copy Link to Selection
- [BuiltWith Lookup](https://hypercub3.github.io/Bookmarklets/Bookmarklets/builtwith.html) — Send a public page address to BuiltWith to look up its technology stack.
- [GitHub HTML Preview](https://hypercub3.github.io/Bookmarklets/Bookmarklets/html-preview.html) — Preview a public GitHub HTML file through htmlpreview.github.io.

### Search & research
- [Article Statistics](https://hypercub3.github.io/Bookmarklets/Bookmarklets/article-statistics.html) — Count words, sentences and paragraphs, compare paragraph lengths and estimate vocabulary diversity and English readability.
- [Phrase Frequency](https://hypercub3.github.io/Bookmarklets/Bookmarklets/phrase-frequency.html) — Rank repeated phrases of two to five words and jump between occurrences in the article.
- [Duplicate Passage Finder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/duplicate-passage-finder.html) — Find repeated sentences or paragraphs and jump to each occurrence.
- [Definition Finder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/definition-finder.html) — Collect glossary entries, marked terms and likely definitions with links back to the article.
- [DOI & ISBN Finder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/doi-isbn-finder.html) — Find and copy DOI and ISBN identifiers. Optionally look them up on DOI.org or Google Books.
- [Reference Cross-Checker](https://hypercub3.github.io/Bookmarklets/Bookmarklets/reference-cross-checker.html) — Compare numbered citations with the reference list and flag missing, duplicate or possibly unused numbers.
- [Question Finder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/question-finder.html) — List questions from an article, filter them by text and jump to the original sentences.
- [Article Structure Map](https://hypercub3.github.io/Bookmarklets/Bookmarklets/article-structure-map.html) — Compare section lengths in a bar chart and select a heading to jump there.
- [Proximity Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/proximity-search.html) — Find passages containing two or more words in any order within a word limit you set.
- [Acronym Finder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/acronym-finder.html) — Collect abbreviations and likely definitions from the article and jump to their first appearances.
- [Article Timeline](https://hypercub3.github.io/Bookmarklets/Bookmarklets/article-timeline.html) — Arrange dates from an article in chronological order with their surrounding sentences.
- [Research Clipper](https://hypercub3.github.io/Bookmarklets/Bookmarklets/research-clipper.html) — Save quotations and notes for a page, export them as Markdown or print a research report. · Versions: Save quotations / Markdown export / Printable research notes
- [Citation Generator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/citation-generator.html) — Draft an editable APA, MLA, Chicago or BibTeX citation from page metadata.
- [Find Publication Date](https://hypercub3.github.io/Bookmarklets/Bookmarklets/find-publication-date.html) — Compare publication and revision dates from metadata, structured data, time elements and article text.
- [Exact Phrase Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/exact-phrase-search.html) — Search Google for selected or entered words enclosed in quotation marks.
- [Multi-Engine Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/multi-engine-search.html) — Send selected or entered text to your choice of Google, Bing, DuckDuckGo and Google Scholar.
- [Search Within Path](https://hypercub3.github.io/Bookmarklets/Bookmarklets/search-within-path.html) — Choose a section of the current website and search it with Google.
- [Find References](https://hypercub3.github.io/Bookmarklets/Bookmarklets/find-references.html) — Collect marked citations, footnotes and outbound article links for copying.
- [Word Frequency](https://hypercub3.github.io/Bookmarklets/Bookmarklets/word-frequency.html) — Rank words or phrases in the article or count words in a selection. · Versions: Article words / Phrase frequency / Selected text only
- [Concordance](https://hypercub3.github.io/Bookmarklets/Bookmarklets/concordance.html) — Find passages by text, whole words, regular expressions or nearby terms and jump to each match. · Versions: Partial matches / Whole words / Regular expressions / Proximity search
- [Site Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/site-google.html) — Search the current site with Google, Bing or Yandex in the same tab or a new one. · Versions: Google · new tab / Google · same tab / Bing · new tab / Bing · same tab / Yandex · new tab / Yandex · same tab
- [Yandex URL Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/yandex-url.html) — Search within the current URL path or limit the search to this exact address. · Versions: Standard / Exact URL / Path · same tab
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
- [Google Search Personalization](https://hypercub3.github.io/Bookmarklets/Bookmarklets/personalization.html) — Set the pws parameter to zero on the current Google search URL.
- [You.com Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/you-search.html) — Enter a query and open You.com search results in a new tab.
- [File Type Search](https://hypercub3.github.io/Bookmarklets/Bookmarklets/file-search.html) — Enter a query and an extension such as PDF to narrow a Google search.

### Save & share
<!-- visible: yes -->
- [Raindrop.io](https://hypercub3.github.io/Bookmarklets/Bookmarklets/raindrop.html) — Save the current link to a Raindrop.io collection with its title filled in.
- [Instapaper](https://hypercub3.github.io/Bookmarklets/Bookmarklets/instapaper.html) — Send an article to your Instapaper reading list through AddToAny.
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
- [Share via WhatsApp](https://hypercub3.github.io/Bookmarklets/Bookmarklets/whatsapp.html) — Open a WhatsApp draft containing the current page address.

### Web archives
- [Archive Comparison](https://hypercub3.github.io/Bookmarklets/Bookmarklets/archive-comparison.html) — Keep the current page open and look up a Wayback snapshot near a chosen date in a new tab.
- [Archive Hub](https://hypercub3.github.io/Bookmarklets/Bookmarklets/archive-hub.html) — Look up or request public snapshots of the current URL with Wayback Machine or Archive.ph.
- [Wayback History](https://hypercub3.github.io/Bookmarklets/Bookmarklets/wayback.html) — Look up earlier snapshots of the current URL in the Internet Archive. · Versions: Standard / Same tab / Same tab · escaped URL
- [Save to Wayback](https://hypercub3.github.io/Bookmarklets/Bookmarklets/wayback-save.html) — Open Save Page Now with the current address to request a new snapshot. · Versions: Standard / Same tab
- [Archive.ph History](https://hypercub3.github.io/Bookmarklets/Bookmarklets/archive-ph.html) — Look for archived copies of a page or go straight to its most recent snapshot. · Versions: Standard / Newest snapshot
- [Save to Archive.ph](https://hypercub3.github.io/Bookmarklets/Bookmarklets/archive-ph-save.html) — Pass the current address to the Archive.ph submission page.

### Bookmarklets for bookmarklets
- [Bookmarklet Exporter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-exporter.html) — Download selected tools or favorites from this catalog as a browser bookmarks HTML file with a folder for each category.
- [Bookmarklet Beautifier](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-beautifier.html) — Decode a bookmarklet and format its JavaScript with adjustable indentation for reading and copying.
- [Bookmarklet Compatibility Checker](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-compatibility-checker.html) — Review a bookmarklet for browser-specific features, permission requirements, external dependencies and URL length without running it.
- [Bookmarklet Test Playground](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-test-playground.html) — Open a disposable sample page with an article, pictures, links, a table and a form for testing trusted bookmarklets.
- [Bookmarklet Cheat Sheet](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-cheat-sheet.html) — Choose bookmarklets from the catalog or page, edit descriptions and usage notes and print a reference sheet or save it as a PDF.
- [Bookmarklet Launcher](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-launcher.html) — Run one of eight built-in tools from a searchable floating menu.
- [Bookmarklet Finder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-finder.html) — List JavaScript links on the page and copy their URLs without running them.
- [Bookmarklet Decoder](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-decoder.html) — Turn a percent-encoded bookmarklet URL into JavaScript without executing it.
- [Bookmarklet Maker](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-maker.html) — Convert JavaScript into an encoded bookmarklet URL for copying.
- [Bookmarklet Inspector](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-inspector.html) — Scan bookmarklet source for code length, URL literals, dependencies, network calls and storage references.
- [Bookmarklet Comparator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-comparator.html) — Compare two decoded bookmarklets with spacing normalized and differences marked.
- [Bookmarklet Installation Page Generator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-installation-page-generator.html) — Download a standalone HTML installer for a named script using the catalog design.
- [Bookmarklet Bundle Maker](https://hypercub3.github.io/Bookmarklets/Bookmarklets/bookmarklet-bundle-maker.html) — Combine selected bookmarklets into a self-contained searchable launcher.
- [Safari Bookmarklet Helper](https://hypercub3.github.io/Bookmarklets/Bookmarklets/safari-bookmarklets.html) — Highlight bookmarklet links and prefix their addresses with #removeme_ for manual installation in Safari.

### Utilities
- [Selection Calculator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/selection-calculator.html) — Calculate a selected arithmetic expression locally with percentages, parentheses and powers.
- [Unit Converter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/unit-converter.html) — Select measurements to see common equivalents for length, weight, temperature, volume, speed, area and time.
- [Time Zone Converter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/time-zone-converter.html) — Convert a selected date and time with a UTC offset or named region to local time and UTC.
- [Sum Selected Numbers](https://hypercub3.github.io/Bookmarklets/Bookmarklets/sum-selected-numbers.html) — Calculate the count, sum, average, minimum, maximum and median of numbers in selected text.
- [Text Case Converter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/text-case-converter.html) — Convert selected text to sentence case, title case, uppercase or lowercase and copy the result.
- [List Sorter](https://hypercub3.github.io/Bookmarklets/Bookmarklets/list-sorter.html) — Alphabetize, sort naturally, reverse, shuffle or deduplicate selected lines.
- [Character Inspector](https://hypercub3.github.io/Bookmarklets/Bookmarklets/character-inspector.html) — Inspect Unicode code points, counts, hidden spaces and unusual punctuation in selected text.
- [Page Stopwatch](https://hypercub3.github.io/Bookmarklets/Bookmarklets/page-stopwatch.html) — Track time while the page is visible and automatically pause when the tab is hidden.
- [Corner Timer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/corner-timer.html) — Use a draggable stopwatch, countdown, Pomodoro clock or repeating interval timer. · Versions: Stopwatch and countdown / Pomodoro / Repeating interval timer
- [Filled Form Bookmarklet Maker](https://hypercub3.github.io/Bookmarklets/Bookmarklets/filled_form_bookmarklet_maker.html) — Create a second bookmark that restores form values without submitting them. Avoid sensitive information.
- [Reveal Password Fields](https://hypercub3.github.io/Bookmarklets/Bookmarklets/reveal.html) — Show the contents of password fields as plain text on the current page.
- [Enable Form Autocomplete](https://hypercub3.github.io/Bookmarklets/Bookmarklets/remember-password.html) — Turn on existing autocomplete attributes and clear inline form submission handlers.
- [+ Custom Web Clip Icon](https://hypercub3.github.io/Bookmarklets/Bookmarklets/webclip.html) — Supply an image URL to add an Apple touch icon to the current page. This way you can choose the icon that appears on your home screen
- [Standalone Mode](https://hypercub3.github.io/Bookmarklets/Bookmarklets/standalone-toggle.html) — Toggle, enable or disable standalone mode before adding a page to your home screen. · Versions: Toggle / Toggle · Apple only / Enable / Enable · Apple only / Enable · Apple console / Disable / Disable · Apple only / Disable · Apple console
- [Restore Right-Click](https://hypercub3.github.io/Bookmarklets/Bookmarklets/context-menu.html) — Restore the context menu or clear document-level mouse handlers. · Versions: Enable context menu / Simple right-click
- [Keep Alive](https://hypercub3.github.io/Bookmarklets/Bookmarklets/keep-alive.html) — Display the page in a full-window frame that reloads every 15 minutes.
- [Google Calculator](https://hypercub3.github.io/Bookmarklets/Bookmarklets/google-tools.html) — Open the Google calculator, or choose a color picker or unit converter instead. · Versions: Standard / Color picker / Unit converter
- [Easy Timer](https://hypercub3.github.io/Bookmarklets/Bookmarklets/easy-timer.html) — Enter a number of minutes to request a Google timer in a new tab.
- [Birthday Moon Phase](https://hypercub3.github.io/Bookmarklets/Bookmarklets/moon.html) — Look up a date in a lunar calendar on Lunaf or PhasesMoon. · Versions: Standard / PhasesMoon

<!-- catalog:end -->

## Sources and versions

- Save & share includes 14 tools adapted from the Add to bookmarklets export. Plus signs in that export identify add-to actions. They carry no recommendation rating. Wayback and Archive.ph remain under Web archives. The installers identify sharing destinations and external scripts. Instapaper uses AddToAny so the public copies contain no personal account identifiers.
- The original Firefox import included 79 scripts. Archive folders contribute five distinct additions, including two alternate versions. Dead, Old and Broken folders remain excluded. Existing bookmarklets were kept when the only differences were formatting, encoding, variable names or minor repairs.
- The four Readable presets apply the saved colors and typography locally. Some Firefox scripts use updated HTTPS addresses, selection handling or pop-up checks. Bookmarklets marked External script run third-party code on the active page.

- The original [installers](Bookmarklets/), [highlighter files](Highlighters/), [scrolling notes](Auto-Scroll%20v1-noalert%20bookmarklet-docs.md) and [site searches](Current%20Site%20Searches.md) are preserved. The [previous homepage](history/previous-index.html) and [original introduction](history/previous-README.md) are archived.
- Related versions share a menu. Under Key Features, each alternative links to its own [standalone installer](Versions/). Repeated source listings, encoded copies, incomplete drafts, color samples and saved conversation links are omitted. Complete, distinct scripts from development notes are included without private conversations. The installers contain the bookmarklet code. Use View raw bookmarklet code to inspect it.
- The former Community shortcuts are now grouped by function. They adapt [hariprasd/cool-bookmarklets](https://github.com/hariprasd/cool-bookmarklets) under [CC0](credits/CC0.txt). Element Isolator comes from [DOM Mouse-Over Element Selection and Isolation](https://dzone.com/articles/dom-mouse-over-element-0). Original authors retain their respective rights.
- Installation copies use HTTPS where supported. Small repairs include a missing context-menu handler guard, empty-selection checks for cropping, quoted highlight terms, pastel match counts, the scrolling limit, and URL encoding for search and Archive.ph. Some archived versions and external services may no longer work. Use duplicate tabs for page editing and public addresses for archive services.
