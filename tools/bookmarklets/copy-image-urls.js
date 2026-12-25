const urls = new Set();
for (const image of document.images) {
  // Prefer the browser's chosen responsive source. Try lazy-load attributes
  // when the image still has a placeholder or no current source.
  const choices = [image.currentSrc, image.dataset.src, image.dataset.lazySrc,
    image.dataset.original, image.getAttribute('src')];
  for (const raw of choices) {
    if (!raw?.trim()) continue;
    try {
      const url = new URL(raw, image.baseURI);
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        urls.add(url.href);
        break;
      }
    } catch {}
  }
}
const ui = panel('image-urls', 'Copy Image URLs');
if (urls.size) {
  node(ui.body, 'p', urls.size + (urls.size === 1 ? ' unique image URL' : ' unique image URLs'));
  output(ui, [...urls].join('\n'), 'Image URLs').copy();
} else ui.status.textContent = 'No web image URLs found. Try again after the images load.';
