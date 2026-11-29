import {MODE_FRAMES, paintFrame, resolvePreset} from 'thinking-orbs/engine';

// Only show the status for a wait long enough to notice.
const showDelay = 400;
const maxWait = 5000;

function pagePath(url) {
  return url.pathname.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/\/$/, '') || '/';
}

function watchOpening(doc, win, done, signal) {
  const once = {once:true, signal};
  const id = win.location.hash.slice(1);

  function watchImage(document, art) {
    const target = id && document.getElementById(id);
    const img = (target && (target.matches('img[src]') ? target : target.querySelector('img[src]'))) || art;
    if (!img || img.complete) { done(); return; }
    if (img.loading === 'lazy') {
      img.fetchPriority = 'high';
      img.loading = 'eager';
    }
    img.addEventListener('load', done, once);
    img.addEventListener('error', done, once);
  }

  const frame = doc.querySelector('[data-opening-frame]');
  if (frame) {
    const childReady = () => {
      const child = frame.contentDocument;
      if (child) watchImage(child, null);
      else done();
    };
    if (frame.dataset.coverReady === 'true') childReady();
    else {
      frame.addEventListener('portfolio:cover-ready', childReady, once);
      // File previews can have an opaque iframe origin.
      if (doc.readyState === 'complete') childReady();
      else win.addEventListener('load', childReady, once);
    }
  } else {
    const art = doc.querySelector('[data-opening-art]');
    watchImage(doc, art?.matches('img') ? art : art?.querySelector('img'));
  }
}

export function startPageLoader(element, win = window) {
  if (!element) return () => {};
  const doc = element.ownerDocument;
  const canvas = element.querySelector('canvas');
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const dpr = Math.min(2, win.devicePixelRatio || 1);
  let cycle, delay, deadline, frame, ctx, preset, started;

  function draw(now) {
    if (element.hidden || doc.hidden || !ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 64, 64);
    const seconds = motion.matches ? .6 : (now - started) / 1000 * preset.speed;
    paintFrame(ctx, MODE_FRAMES[preset.mode](64, seconds, preset.opts), true);
    element.classList.add('is-painted');
    if (!motion.matches) frame = win.requestAnimationFrame(draw);
  }

  function redraw() {
    win.cancelAnimationFrame(frame);
    draw(win.performance.now());
  }

  function show() {
    if (!preset) {
      preset = resolvePreset('searching', 64);
      canvas.width = canvas.height = Math.round(64 * dpr);
      try { ctx = canvas.getContext('2d'); } catch { /* CSS supplies the spinner. */ }
    }
    started = win.performance.now();
    element.hidden = false;
    redraw();
  }

  function finish() {
    cycle?.abort();
    win.clearTimeout(delay);
    win.clearTimeout(deadline);
    win.cancelAnimationFrame(frame);
    element.hidden = true;
  }

  function begin() {
    finish();
    cycle = new win.AbortController();
    delay = win.setTimeout(show, showDelay);
    deadline = win.setTimeout(finish, maxWait);
    return cycle.signal;
  }

  function leave(event) {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const dest = new URL(link.href, doc.baseURI);
    if (dest.origin !== win.location.origin || pagePath(dest) === pagePath(win.location)) return;
    const sections = doc.querySelectorAll('header nav a[href]');
    if ([...sections].some(section => pagePath(new URL(section.href, doc.baseURI)) === pagePath(dest))) begin();
  }

  const listeners = new win.AbortController();
  const options = {signal:listeners.signal};
  win.addEventListener('click', leave, options);
  win.addEventListener('pagehide', finish, options);
  win.addEventListener('pageshow', event => { if (event.persisted) finish(); }, options);
  doc.addEventListener('visibilitychange', redraw, options);
  motion.addEventListener('change', redraw, options);

  watchOpening(doc, win, finish, begin());
  return () => { listeners.abort(); finish(); };
}
