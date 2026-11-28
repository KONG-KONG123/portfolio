import {MODE_FRAMES, paintFrame, resolvePreset} from 'thinking-orbs/engine';

// Each layout identifies only its first visible artwork. The rest of the page
// can continue loading after the reader starts using it.
function watchCover(doc, win, finish) {
  const frame = doc.querySelector('[data-opening-frame]');
  const poster = doc.querySelector('[data-opening-poster]');
  const art = doc.querySelector('[data-opening-art]');
  const image = art?.matches('img') ? art : art?.querySelector('img');
  const events = new win.AbortController();
  const once = {once:true, signal:events.signal};
  if (frame) {
    frame.addEventListener('portfolio:cover-ready', finish, once);
    if (frame.dataset.coverReady === 'true') finish();
  } else if (image) {
    // The static image is reused by the gallery renderer. Reparenting a picture
    // can interrupt an early decode, so start it after the selected source loads.
    const decode = () => image.decode ? image.decode().then(finish, finish) : finish();
    image.addEventListener('load', decode, once);
    image.addEventListener('error', finish, once);
    if (image.complete) decode();
  } else if (poster) {
    // Observe the video poster's existing preload without starting a second fetch.
    poster.addEventListener('load', finish, once);
    poster.addEventListener('error', finish, once);
    if (win.performance.getEntriesByName?.(poster.href).length) finish();
  } else finish();
  return () => events.abort();
}

export function startPageLoader(element, win = window) {
  if (!element) return () => {};
  const doc = element.ownerDocument;
  const canvas = element.querySelector('canvas');
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
  let ctx;
  try { ctx = canvas.getContext('2d'); } catch { /* The status is optional. */ }
  if (!ctx) return () => {};

  const dpr = Math.min(2, win.devicePixelRatio || 1);
  canvas.width = canvas.height = Math.round(64 * dpr);
  const preset = resolvePreset('searching', 64);
  const started = win.performance.now();
  let frame = 0, hideTimer = 0, finished = false;
  let stopWatching = () => {};

  function draw(time) {
    frame = 0;
    if (finished || element.hidden || doc.hidden) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 64, 64);
    const seconds = motion.matches ? 0.6 : (time - started) / 1000 * preset.speed;
    paintFrame(ctx, MODE_FRAMES[preset.mode](64, seconds, preset.opts), true);
    if (!motion.matches) frame = win.requestAnimationFrame(draw);
  }

  function visibility() {
    win.cancelAnimationFrame(frame);
    draw(win.performance.now());
  }

  function finish() {
    if (finished) return;
    finished = true;
    win.cancelAnimationFrame(frame);
    win.clearTimeout(showTimer);
    win.clearTimeout(deadline);
    stopWatching();
    doc.removeEventListener('DOMContentLoaded', ready);
    doc.removeEventListener('visibilitychange', visibility);
    win.removeEventListener('pagehide', finish);
    motion.removeEventListener('change', visibility);
    if (element.hidden) return;
    element.classList.add('is-leaving');
    element.setAttribute('aria-hidden', 'true');
    if (motion.matches || doc.hidden) element.hidden = true;
    else hideTimer = win.setTimeout(() => { element.hidden = true; }, 140);
  }

  function ready() {
    stopWatching = watchCover(doc, win, finish);
    if (finished) stopWatching();
  }

  const showTimer = win.setTimeout(() => {
    element.hidden = false;
    visibility();
  }, 160);
  const deadline = win.setTimeout(finish, 2500);
  doc.addEventListener('visibilitychange', visibility);
  win.addEventListener('pagehide', finish, {once:true});
  motion.addEventListener('change', visibility);
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', ready, {once:true});
  else ready();

  return () => {
    finish();
    win.clearTimeout(hideTimer);
    element.hidden = true;
  };
}
