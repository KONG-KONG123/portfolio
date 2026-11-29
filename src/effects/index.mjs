import {startPageLoader} from './page-loader.mjs';
import {startEyeTracker} from './eye-tracker.mjs';
import {startSiriGlow} from './siri-glow.mjs';

function enableContacts() {
  function attach() {
    const eye = document.getElementById('eyeTracker');
    if (!eye || !document.getElementById('eyeContacts')) return false;
    startEyeTracker(eye);
    startSiriGlow(eye);
    return true;
  }
  if (attach()) return;
  const pending = new MutationObserver(() => { if (attach()) pending.disconnect(); });
  pending.observe(document.body, {childList:true, subtree:true});
}

function startEffects() {
  startPageLoader(document.getElementById('pageLoader'));
  if (document.getElementById('galleryRetry') && !window.openWechat) {
    document.addEventListener('portfolio:ready', enableContacts, {once:true});
  } else {
    enableContacts();
  }
}

const styles = document.getElementById('effectsStyles');
if (styles?.media === 'print') styles.addEventListener('load', startEffects, {once:true});
else startEffects();
