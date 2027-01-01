const ui = panel('unlock-text-selection-and-paste', 'Unlock Text Selection & Paste');
const style = document.createElement('style');
style.textContent = '*,*::before,*::after{-webkit-user-select:text!important;-moz-user-select:text!important;user-select:text!important}';
(document.head || document.documentElement).append(style);

const blocked = ['copy', 'cut', 'paste', 'selectstart'];
const allow = e => e.stopImmediatePropagation();
for (const type of blocked) window.addEventListener(type, allow, {capture: true, signal: ui.signal});

const props = ['oncopy', 'oncut', 'onpaste', 'onselectstart'];
const savedProps = [];
const savedAttrs = [];
const savedStyles = [];
let cleared = 0;

function clearTarget(target) {
  if (!target) return;
  for (const prop of props) {
    if (typeof target[prop] === 'function') {
      savedProps.push([target, prop, target[prop]]);
      target[prop] = null;
      cleared++;
    }
    if (target instanceof Element && target.hasAttribute(prop)) {
      savedAttrs.push([target, prop, target.getAttribute(prop)]);
      target.removeAttribute(prop);
      cleared++;
    }
  }
}

clearTarget(window);
clearTarget(document);
for (const el of document.querySelectorAll('*')) {
  if (el === ui.host) continue;
  clearTarget(el);
  if (el.style?.getPropertyPriority('user-select') === 'important' && el.style.getPropertyValue('user-select') === 'none') {
    savedStyles.push([el, 'user-select', el.style.getPropertyValue('user-select'), 'important']);
    el.style.setProperty('user-select', 'text', 'important');
    cleared++;
  }
  if (el.style?.getPropertyPriority('-webkit-user-select') === 'important' && el.style.getPropertyValue('-webkit-user-select') === 'none') {
    savedStyles.push([el, '-webkit-user-select', el.style.getPropertyValue('-webkit-user-select'), 'important']);
    el.style.setProperty('-webkit-user-select', 'text', 'important');
    cleared++;
  }
}

ui.status.textContent = cleared
  ? `Text selection, copying and pasting unlocked (${cleared} inline restriction${cleared === 1 ? '' : 's'} cleared). Close to restore.`
  : 'Text selection, copying and pasting unlocked. Close to restore.';

ui.signal.onabort = () => {
  style.remove();
  for (const [el, key, value, priority] of savedStyles.reverse()) el.style.setProperty(key, value, priority);
  for (const [el, attr, value] of savedAttrs.reverse()) el.setAttribute(attr, value);
  for (const [target, prop, fn] of savedProps.reverse()) target[prop] = fn;
};
