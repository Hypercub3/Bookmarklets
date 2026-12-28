const files=[];
for(const a of document.querySelectorAll('a[href]')){
  if(!/^https?:$/.test(a.protocol))continue;
  if(a.hasAttribute('download')||/\.(pdf|zip|rar|7z|gz|bz2|tar|xz|docx?|pptx?|xlsx?|csv|tsv|rtf|odp|ods|odt|epub|mobi|txt|md|json|xml|mp[34]|wav|flac|webm|mov|avi|jpe?g|png|svg|webp|gif|dmg|exe|msi|apk|iso)$/i.test(a.pathname))
    files.push([a.href,a.innerText.trim()||a.download||a.pathname.split('/').pop()]);
}
linkList('extract-file-links','Extract File Links',files);
