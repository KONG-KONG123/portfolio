import {MODE_FRAMES, paintFrame, resolvePreset} from 'thinking-orbs/engine';

export function startPageLoader(element, win = window) {
  if (!element) return () => {};
  const doc = element.ownerDocument;
  const canvas = element.querySelector('canvas');
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
  let ctx;
  try { ctx = canvas.getContext('2d'); } catch { /* Leave the page usable without Canvas. */ }
  if (!ctx) return () => {};

  const dpr = Math.min(2, win.devicePixelRatio || 1);
  canvas.width = canvas.height = Math.round(64 * dpr);
  const preset = resolvePreset('searching', 64);
  const started = win.performance.now();
  let frame = 0, finishTimer = 0, hideTimer = 0, finished = false;

  function draw(time) {
    frame = 0;
    if (finished || doc.hidden) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, 64, 64);
    const seconds = motion.matches ? 0.6 : (time - started) / 1000 * preset.speed;
    paintFrame(ctx, MODE_FRAMES[preset.mode](64, seconds, preset.opts), true);
    if (!motion.matches) frame = win.requestAnimationFrame(draw);
  }

  function visibility() {
    win.cancelAnimationFrame(frame);
    frame = 0;
    if (!finished && !doc.hidden) draw(win.performance.now());
  }

  function finish() {
    if (finished) return;
    finished = true;
    win.cancelAnimationFrame(frame);
    win.clearTimeout(deadline);
    win.clearTimeout(finishTimer);
    doc.removeEventListener('DOMContentLoaded', ready);
    doc.removeEventListener('visibilitychange', visibility);
    motion.removeEventListener('change', visibility);
    element.classList.add('is-leaving');
    element.setAttribute('aria-hidden', 'true');
    hideTimer = win.setTimeout(() => { element.hidden = true; }, motion.matches ? 0 : 180);
  }

  function ready() {
    // DOM readiness, not window.load: lazy images and deferred 3D are not blockers.
    finishTimer = win.setTimeout(finish, Math.max(0, 320 - (win.performance.now() - started)));
  }

  element.hidden = false;
  const deadline = win.setTimeout(finish, 2500);
  doc.addEventListener('visibilitychange', visibility);
  motion.addEventListener('change', visibility);
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', ready, {once:true});
  else ready();
  draw(started);

  return () => {
    finish();
    win.clearTimeout(hideTimer);
    element.hidden = true;
  };
}
