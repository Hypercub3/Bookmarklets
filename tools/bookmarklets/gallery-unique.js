// The gallery groups repeated images, unlike the page-order readers.
const seenImages=new Set();
let uniqueCount=0;
for(const img of photos){
  const url=img.currentSrc||img.src;
  if(seenImages.has(url))continue;
  seenImages.add(url);
  photos[uniqueCount++]=img;
}
photos.length=uniqueCount;
