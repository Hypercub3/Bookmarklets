const photos = [...document.images].filter(img => img.complete && img.naturalWidth && img.naturalHeight);
const photoName = img => (img.alt.trim() || img.title || 'Image').slice(0,90);
const photoSize = img => img.naturalWidth+' × '+img.naturalHeight;
function photoCopy(parent,img) {
  const copy = node(parent,'img');
  copy.alt = img.alt;
  copy.referrerPolicy = img.referrerPolicy;
  if (img.crossOrigin) copy.crossOrigin = img.crossOrigin;
  copy.src = img.currentSrc || img.src;
  return copy;
}
function needPhotos(ui) {
  if (photos.length) return true;
  ui.status.textContent = 'No loaded images found. Scroll to load pictures and try again.';
  return false;
}
