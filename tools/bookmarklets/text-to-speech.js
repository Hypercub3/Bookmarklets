const selection = getSelection()?.toString().trim();
const article = document.querySelector('article') || document.querySelector('main,[role="main"]') || document.body;
const content = selection || article.innerText.trim();
const ui = panel('speech', 'Text to Speech');
const synth = window.speechSynthesis;
if (!synth || !window.SpeechSynthesisUtterance) {
  ui.status.textContent = 'Speech synthesis is unavailable in this browser.';
  return;
}
if (!content) { ui.status.textContent = 'Select some text and run again.'; return; }
const chunks = content.replace(/\s+/g, ' ').match(/.{1,180}(?:[.!?。！？]\s+|$)|.{1,180}(?:\s+|$)|.{1,180}/gu);
node(ui.body, 'p', (selection ? 'Selection' : 'Page text') + ' · ' + content.length.toLocaleString() + ' characters');
const voice = node(ui.body, 'select');
voice.setAttribute('aria-label', 'Voice');
voice.style.width = '100%';
const rate = node(ui.body, 'select');
rate.setAttribute('aria-label', 'Speed');
rate.style.marginTop = '8px';
for (const speed of [0.5,0.75,1,1.25,1.5,2]) node(rate, 'option', speed+'×').value = speed;
rate.value = '1';
function voices() {
  const chosen = voice.value;
  voice.replaceChildren();
  node(voice,'option','Browser default').value = '';
  for (const v of synth.getVoices()) {
    node(voice,'option',v.name+' · '+v.lang+(v.localService?' · local':' · online')).value = v.voiceURI;
  }
  voice.value = chosen;
  if (voice.selectedIndex < 0) voice.selectedIndex = 0;
}
voices();
synth.addEventListener('voiceschanged', voices, {signal:ui.signal});
let index = 0, current = null, paused = false;
function reset(message) {
  const owned = current;
  current = null;
  if (owned) {
    if (paused) synth.resume();
    synth.cancel();
  }
  index = 0;
  paused = false;
  play.textContent = 'Play';
  stop.disabled = true;
  ui.status.textContent = message;
}
function speak() {
  const part = new SpeechSynthesisUtterance(chunks[index]);
  current = part;
  part.voice = synth.getVoices().find(v => v.voiceURI === voice.value) || null;
  part.lang = part.voice?.lang || document.documentElement.lang || navigator.language;
  part.rate = Number(rate.value);
  part.onend = () => {
    if (part !== current) return;
    current = null;
    if (++index === chunks.length) reset('Finished.');
    else speak();
  };
  part.onerror = e => {
    if (part !== current) return;
    current = null;
    reset('Speech failed (' + e.error + '). Try another voice.');
  };
  ui.status.textContent = 'Reading part ' + (index + 1) + ' of ' + chunks.length;
  play.textContent = 'Pause';
  stop.disabled = false;
  synth.speak(part);
}
const play = button(ui.actions, 'Play', () => {
  if (!current) return speak();
  paused = !paused;
  if (paused) synth.pause(); else synth.resume();
  play.textContent = paused ? 'Resume' : 'Pause';
  ui.status.textContent = paused ? 'Paused' : 'Reading part ' + (index + 1) + ' of ' + chunks.length;
});
const stop = button(ui.actions, 'Stop', () => reset('Stopped.'));
ui.signal.addEventListener('abort', () => reset(''));
reset('Some voices send text to a speech provider. Choose a local voice for private text.');
