import {createEdgeRenderer} from './siri-shader.mjs';
import {createRefraction} from './siri-refraction.mjs';

const travelMs = 760;
const frameMs = 1000 / 60;

export function startSiriGlow(eye, win = window) {
  const doc = eye.ownerDocument;
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const events = new win.AbortController();
  const on = (target, type, handler) => target?.addEventListener(type, handler, {signal:events.signal});
  let root, canvas, fallback, refraction, renderer;
  let x = 0, y = 0, farRadius = 0, width = 0, height = 0;
  let hovering = false, frame = 0, previous = 0, progress = 0, alpha = 0, flowTime = 0;
  let presentStaticFrame = false;

  function measureEye() {
    const rect = eye.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 2;
    farRadius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + 150;
  }

  function resize() {
    if (!root || root.hidden) return;
    // A gallery can reserve a scrollbar gutter even when the scrollbar is hidden.
    // Give the backdrop and drawing buffer the same visible CSS-pixel viewport.
    width = doc.documentElement.clientWidth || win.innerWidth;
    height = doc.documentElement.clientHeight || win.innerHeight;
    root.style.setProperty('--siri-width', width + 'px');
    root.style.setProperty('--siri-height', height + 'px');
    measureEye();
    renderer?.resize(width, height, Math.min(win.devicePixelRatio || 1, 1.75));
    refraction.resize(width, height);
    presentStaticFrame = motion.matches && !!renderer;
    wake();
  }

  function ensureStage() {
    if (root) return;
    root = doc.createElement('div');
    root.className = 'siri-webgl-root';
    root.hidden = true;
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '<div class="siri-refract-backdrop"></div><canvas id="siriShaderCanvas" class="siri-shader-canvas"></canvas><div class="siri-edge-fallback" hidden></div>';
    canvas = root.querySelector('canvas');
    fallback = root.lastElementChild;
    const backdrop = root.firstElementChild;
    doc.body.append(root);
    refraction = createRefraction(root, backdrop, win);
    renderer = win.WebGLRenderingContext && createEdgeRenderer(canvas);
    fallback.hidden = !!renderer;
    on(canvas, 'webglcontextlost', event => {
      event.preventDefault();
      renderer = null;
      fallback.hidden = false;
      if (!root.hidden) wake();
    });
    on(canvas, 'webglcontextrestored', () => {
      renderer = createEdgeRenderer(canvas);
      fallback.hidden = !!renderer;
      resize();
    });
  }

  function sleep() {
    if (frame) win.cancelAnimationFrame(frame);
    frame = previous = progress = alpha = flowTime = 0;
    hovering = false;
    presentStaticFrame = false;
    refraction?.clear();
    if (root) root.hidden = true;
  }

  function draw(now) {
    frame = 0;
    const dt = Math.max(0, now - previous);
    previous = now;
    if (motion.matches) {
      if (!hovering) { sleep(); return; }
      progress = alpha = 1;
    } else if (hovering) {
      progress = Math.min(1, progress + dt / travelMs);
      alpha = 1 - (1 - alpha) * .86 ** (dt / frameMs);
      if (1 - alpha < .001) alpha = 1;
      flowTime += dt / 1000;
    } else {
      // Keep the front at its last radius while the light and displacement dissolve.
      alpha *= .92 ** (dt / frameMs);
      if (alpha < .01) { sleep(); return; }
    }
    const radius = 38 + (1 - (1 - progress) ** 4) * (farRadius - 38);
    refraction.draw(x, y, radius, progress, alpha);
    if (renderer) {
      renderer.draw(x, y, radius, progress, alpha, motion.matches ? 0 : flowTime);
    } else {
      fallback.style.opacity = alpha;
      fallback.style.clipPath = progress === 1 ? 'none' : `circle(${radius}px at ${x}px ${y}px)`;
    }
    if (presentStaticFrame) {
      // WebKit can present the previous canvas surface for one compositor frame.
      presentStaticFrame = false;
      wake();
    } else if (!motion.matches && (!hovering || renderer || progress < 1 || alpha < 1)) wake();
  }

  function wake() {
    if (!frame) frame = win.requestAnimationFrame(draw);
  }

  function enter(event) {
    if (event.pointerType === 'touch' || doc.hidden || eye.getAttribute('aria-expanded') === 'true') return;
    ensureStage();
    if (alpha < .08) progress = 0;
    hovering = true;
    root.hidden = false;
    previous = win.performance.now();
    resize();
  }

  function leave() {
    if (!hovering) return;
    hovering = false;
    previous = win.performance.now();
    if (motion.matches) sleep();
    else wake();
  }

  on(eye, 'pointerenter', enter);
  on(eye, 'pointerleave', e => { if (e.pointerType !== 'touch') leave(); });
  on(eye, 'pointercancel', leave);
  on(eye, 'dblclick', leave);
  // The tracker's window move handler places the eye before we read its new center.
  on(win, 'pointermove', e => { if (hovering && e.pointerType !== 'touch') measureEye(); });
  on(eye, 'keydown', () => { if (hovering) measureEye(); });
  const expanded = new win.MutationObserver(() => {
    if (eye.getAttribute('aria-expanded') === 'true') leave();
  });
  expanded.observe(eye, {attributes:true, attributeFilter:['aria-expanded']});
  on(win, 'resize', resize);
  on(win.visualViewport, 'resize', resize);
  on(win.visualViewport, 'scroll', resize);
  on(motion, 'change', () => { if (hovering) { previous = win.performance.now(); resize(); } else sleep(); });
  on(win, 'blur', leave);
  on(win, 'pagehide', sleep);
  on(doc, 'visibilitychange', () => { if (doc.hidden) sleep(); });
  on(doc, 'portfolio:overlaychange', leave);
  return () => {
    sleep();
    expanded.disconnect();
    events.abort();
    root?.remove();
  };
}
