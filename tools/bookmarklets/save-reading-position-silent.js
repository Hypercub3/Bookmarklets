// Use the original bookmarklet's per-page storage without opening a panel.
const target = {host: {id: 'hc-reading'}, status: {}};
const route = () => location.pathname + location.search + (/^#!?\//.test(location.hash) ? location.hash : '');
const page = route();
const slot = Symbol.for('hc-reading.silent');
const active = window[slot];
if (active?.page === page && active.flush()) return;
active?.stop();

const store = pageStore(target);
if (!store) return;
const height = () => Math.max(0, document.scrollingElement.scrollHeight - innerHeight);
function position() {
  const h = height();
  const y = Math.min(h, Math.max(0, scrollY));
  return {y, height: h, progress: h ? y / h : 0};
}
const prior = store.saved;
if (prior && Number.isFinite(prior.y) && Number.isFinite(prior.progress)) {
  const h = height();
  // Keep the saved place if the article hasn't loaded yet.
  if (!h && prior.height) return;
  scrollTo({top: h === prior.height ? prior.y : h * prior.progress, behavior: 'instant'});
} else if (!store.write(position())) return;

let last = position();
const events = new AbortController();
const {signal} = events;
let timer;
function stop() {
  clearTimeout(timer);
  events.abort();
  delete window[slot];
}
function flush() {
  clearTimeout(timer);
  timer = undefined;
  // Never recreate a position cleared with Forget or follow a new article.
  if (route() !== page || !pageStore(target)?.saved) {
    stop();
    return false;
  }
  const current = position();
  if (current.y !== last.y || current.height !== last.height) {
    if (!store.write(current)) {
      stop();
      return false;
    }
    last = current;
  }
  return true;
}
window[slot] = {page, flush, stop};
window.addEventListener('scroll', () => {
  if (!timer) timer = setTimeout(flush, 200);
}, {passive: true, signal});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flush();
}, {signal});
window.addEventListener('pagehide', flush, {signal});
