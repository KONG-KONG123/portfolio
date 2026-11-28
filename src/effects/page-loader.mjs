import {MODE_FRAMES, paintFrame, resolvePreset} from 'thinking-orbs/engine';

const entryDuration = 2200;
const maxWait = 6000;
const fadeDuration = 240;
const handoffKey = 'portfolio-navigation-start';

function pagePath(url) {
  return url.pathname.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/\/$/, '') || '/';
}

// Use actual layout images so the browser keeps its responsive source selection.
// Native lazy loading continues beyond these two nearby pictures.
function prepareNearby(doc, target) {
  const win = doc.defaultView;
  const connection = win.navigator.connection;
  if (connection?.saveData || /2g/.test(connection?.effectiveType || '')) return;
  const start = Math.max(0, target?.getBoundingClientRect().top || 0);
  const fold = start + win.innerHeight;
  let pending = 0;
  for (const img of doc.querySelectorAll('main img[loading="lazy"][src]')) {
    if (img.complete || img.closest('[hidden], [aria-hidden="true"]')) continue;
    const rect = img.getBoundingClientRect();
    if (!rect.width || !rect.height || rect.top < fold - 1 || rect.top > fold + 2 * win.innerHeight) continue;
    img.fetchPriority = 'low';
    img.loading = 'eager';
    if (++pending === 2) break;
  }
}

function waitForImage(img, ready, once) {
  const decode = () => {
    if (img.decode) img.decode().then(ready, ready);
    else ready();
  };
  img.addEventListener('load', decode, once);
  img.addEventListener('error', ready, once);
  if (img.complete) decode();
}

function watchCover(doc, win, ready, signal) {
  const once = {once:true, signal};
  const id = win.location.hash.slice(1);
  function prepare(document, defaultArt) {
    const target = id ? document.getElementById(id) : null;
    const targetImage = target?.matches('img[src]') ? target : target?.querySelector('img[src]');
    const img = targetImage || defaultArt;
    if (targetImage && !targetImage.complete) {
      targetImage.fetchPriority = 'high';
      targetImage.loading = 'eager';
    }
    if (img) waitForImage(img, ready, once);
    prepareNearby(document, target);
    return Boolean(img);
  }

  const frame = doc.querySelector('[data-opening-frame]');
  if (frame) {
    function childReady() {
      if (!frame.contentDocument || !prepare(frame.contentDocument, null)) ready();
    }
    if (frame.dataset.coverReady === 'true') childReady();
    else frame.addEventListener('portfolio:cover-ready', childReady, once);
    // Browsers can isolate double-clicked HTML files from their own iframe.
    // The window load event also covers the embedded document in that case.
    const isolatedFrameLoaded = () => { if (!frame.contentDocument) ready(); };
    if (doc.readyState === 'complete') isolatedFrameLoaded();
    else win.addEventListener('load', isolatedFrameLoaded, once);
    return;
  }
  const art = doc.querySelector('[data-opening-art]');
  if (prepare(doc, art?.matches('img') ? art : art?.querySelector('img'))) return;
  const poster = doc.querySelector('[data-opening-poster]');
  if (!poster) { ready(); return; }
  // Observe the existing home poster preload without starting another request.
  poster.addEventListener('load', ready, once);
  poster.addEventListener('error', ready, once);
  if (win.performance.getEntriesByName?.(poster.href).length) ready();
}

export function startPageLoader(element, win = window) {
  if (!element) return () => {};
  const doc = element.ownerDocument;
  const canvas = element.querySelector('canvas');
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const dpr = Math.min(2, win.devicePixelRatio || 1);
  const preset = resolvePreset('searching', 64);
  let ctx;
  try { ctx = canvas.getContext('2d'); } catch { /* The CSS spinner also works without Canvas. */ }
  canvas.width = canvas.height = Math.round(64 * dpr);
  let active, frame = 0, hideTimer = 0;

  function draw(time) {
    frame = 0;
    if (!active || !ctx || doc.hidden) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 64, 64);
    const seconds = motion.matches ? .6 : (time - active.started) / 1000 * preset.speed;
    paintFrame(ctx, MODE_FRAMES[preset.mode](64, seconds, preset.opts), true);
    element.classList.add('is-painted');
    if (!motion.matches) frame = win.requestAnimationFrame(draw);
  }

  function redraw() {
    win.cancelAnimationFrame(frame);
    draw(win.performance.now());
  }

  function clearCycle() {
    win.cancelAnimationFrame(frame);
    win.clearTimeout(hideTimer);
    if (!active) return;
    active.events.abort();
    win.clearTimeout(active.hold);
    win.clearTimeout(active.deadline);
    active = null;
  }

  function dismiss(immediate = false) {
    clearCycle();
    element.classList.add('is-leaving');
    element.setAttribute('aria-hidden', 'true');
    if (immediate || motion.matches || doc.hidden) element.hidden = true;
    else hideTimer = win.setTimeout(() => { element.hidden = true; }, fadeDuration);
  }

  function show() {
    clearCycle();
    active = {started:win.performance.now(), events:new win.AbortController()};
    element.classList.remove('is-leaving');
    element.removeAttribute('aria-hidden');
    element.hidden = false;
    doc.documentElement.classList.remove('page-entering');
    redraw();
    active.deadline = win.setTimeout(dismiss, maxWait);
    return active;
  }

  function enter(elapsed = 0) {
    const cycle = show();
    const until = cycle.started + Math.max(0, entryDuration - elapsed);
    function ready() {
      if (active !== cycle || cycle.hold) return;
      const remaining = until - win.performance.now();
      if (remaining > 0) cycle.hold = win.setTimeout(dismiss, remaining);
      else dismiss();
    }
    const signal = cycle.events.signal;
    const observe = () => watchCover(doc, win, ready, signal);
    const nav = win.performance.getEntriesByType?.('navigation')[0];
    if (doc.readyState === 'complete' || nav?.domContentLoadedEventStart) observe();
    else doc.addEventListener('DOMContentLoaded', observe, {once:true, signal});
  }

  function leave(event) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const dest = new URL(link.href, doc.baseURI);
    if (dest.origin !== win.location.origin) return;
    const path = pagePath(dest);
    if (path === pagePath(win.location)) return;
    const sections = doc.querySelectorAll('header nav a[href]');
    if (![...sections].some(section => pagePath(new URL(section.href, doc.baseURI)) === path)) return;
    try { win.sessionStorage.setItem(handoffKey, JSON.stringify([path, win.Date.now()])); } catch { /* local file / private mode */ }
    show(); // Let the link navigate immediately while the old document paints the transition.
  }

  function handoffAge() {
    try {
      const item = win.sessionStorage.getItem(handoffKey);
      win.sessionStorage.removeItem(handoffKey);
      if (item) {
        const [path, timestamp] = JSON.parse(item);
        const age = win.Date.now() - timestamp;
        if (path === pagePath(win.location) && age >= 0 && age < 15000) return age;
      }
    } catch { /* A new visit still plays a complete entry. */ }
    return 0;
  }

  const hidden = () => dismiss(true);
  const restored = event => { if (event.persisted) enter(handoffAge()); };
  const listeners = new win.AbortController();
  const options = {signal:listeners.signal};
  win.addEventListener('click', leave, options);
  win.addEventListener('pagehide', hidden, options);
  win.addEventListener('pageshow', restored, options);
  doc.addEventListener('visibilitychange', redraw, options);
  motion.addEventListener('change', redraw, options);

  // On a slow script download the first-paint CSS loader was already visible.
  const firstPaint = win.performance.getEntriesByName?.('first-contentful-paint', 'paint')[0];
  const alreadyVisible = firstPaint && doc.documentElement.classList.contains('page-entering')
    ? Math.max(0, win.performance.now() - firstPaint.startTime) : 0;
  enter(Math.max(alreadyVisible, handoffAge()));
  return () => { listeners.abort(); dismiss(true); };
}
