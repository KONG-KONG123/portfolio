import {startPageLoader} from './page-loader.mjs';
import {startEyeTracker} from './eye-tracker.mjs';

function startEffects() {
  startPageLoader(document.getElementById('pageLoader'));
  const enableContacts = () => startEyeTracker(document.getElementById('eyeTracker'));
  if (document.getElementById('galleryRetry') && !window.openWechat) {
    document.addEventListener('portfolio:ready', enableContacts, {once:true});
  } else {
    enableContacts();
  }
}

const styles = document.getElementById('effectsStyles');
if (styles?.media === 'print') styles.addEventListener('load', startEffects, {once:true});
else startEffects();
