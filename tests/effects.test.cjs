const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {JSDOM} = require('jsdom');
const {createCanvas, loadImage} = require('@napi-rs/canvas');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/effects.css'), 'utf8');
const source = name => import(pathToFileURL(path.join(root, 'src/effects', name + '.mjs')));
const key = 'portfolio-eye-position-v1';

function fixture({width = 1440, height = 900, reduced = false, saved, canvas = true} = {}) {
  const markup = html.slice(html.indexOf('  <div id="pageLoader"'), html.indexOf('  <script src="assets/effects.js"'));
  const dom = new JSDOM(`<!doctype html><style>${css}</style>${markup}<main id="app"></main><div id="modal" inert></div><div id="lightbox" inert></div>`, {
    pretendToBeVisual:true, runScripts:'outside-only', url:'https://portfolio.test/'
  });
  const {window:win} = dom, doc = win.document;
  win.innerWidth = width; win.innerHeight = height;
  win.devicePixelRatio = 2;
  const eye = doc.getElementById('eyeTracker'), loader = doc.getElementById('pageLoader');
  // jsdom has no layout/media-query engine; supply the widget's responsive size.
  eye.style.width = eye.style.height = `${width <= 640 ? 76 : 100}px`;
  const surface = createCanvas(128, 128);
  loader.querySelector('canvas').getContext = () => canvas ? surface.getContext('2d') : null;
  Object.defineProperty(win.HTMLElement.prototype, 'inert', {
    get() { return this.hasAttribute('inert'); },
    set(value) { this.toggleAttribute('inert', value); }
  });
  win.HTMLElement.prototype.getClientRects = function () { return [this.getBoundingClientRect()]; };
  eye.setPointerCapture = id => { eye._pointer = id; };
  eye.hasPointerCapture = id => eye._pointer === id;
  eye.releasePointerCapture = () => { eye._pointer = null; };
  Object.defineProperty(doc, 'readyState', {value:'loading', configurable:true});
  Object.defineProperty(doc, 'hidden', {value:false, configurable:true});
  const motion = new win.EventTarget(); motion.matches = reduced;
  win.matchMedia = () => motion;
  let now = 0, id = 0;
  const frames = new Map(), timers = new Map();
  win.performance.now = () => now;
  win.requestAnimationFrame = fn => { frames.set(++id, fn); return id; };
  win.cancelAnimationFrame = id => frames.delete(id);
  win.setTimeout = (fn, delay) => { timers.set(++id, {fn, time:now + delay}); return id; };
  win.clearTimeout = id => timers.delete(id);
  const tick = (ms = 16.67) => {
    now += ms;
    for (const [id, timer] of [...timers]) if (timer.time <= now && timers.has(id)) { timers.delete(id); timer.fn(); }
    const pending = [...frames.values()]; frames.clear(); pending.forEach(fn => fn(now));
  };
  const hidden = value => {
    Object.defineProperty(doc, 'hidden', {value, configurable:true});
    doc.dispatchEvent(new win.Event('visibilitychange'));
  };
  const pointer = (target, type, x, y, extras = {}) => {
    const event = new win.MouseEvent(type, {clientX:x, clientY:y, bubbles:true, cancelable:true, button:0});
    Object.assign(event, {pointerId:1, pointerType:'mouse', isPrimary:true, ...extras});
    target.dispatchEvent(event);
    return event;
  };
  const press = value => eye.dispatchEvent(new win.KeyboardEvent('keydown', {key:value, bubbles:true, cancelable:true}));
  if (saved !== undefined) win.localStorage.setItem(key, saved);
  const pos = () => ({x:parseFloat(eye.style.left), y:parseFloat(eye.style.top)});
  return {dom, win, doc, eye, loader, surface, frames, timers, motion, tick, pointer, press, pos, hidden};
}

test('eye follows the pointer, then stops its animation loop; hidden/reduced states are static', async () => {
  const {startEyeTracker} = await source('eye-tracker');
  const f = fixture(), stop = startEyeTracker(f.eye, f.win);
  assert.equal(f.eye.hidden, false);
  assert.equal(f.frames.size, 0);
  const original = f.eye.querySelector('[data-eye]').getAttribute('transform');
  f.pointer(f.win, 'pointermove', 20, 20);
  for (let i = 0; i < 140; i++) f.tick();
  assert.notEqual(f.eye.querySelector('[data-eye]').getAttribute('transform'), original);
  assert.equal(f.frames.size, 0, 'settled eyes must not keep requesting frames');
  f.hidden(true);
  assert.equal(f.frames.size, 0); assert.equal(f.timers.size, 0);
  f.hidden(false);
  f.motion.matches = true; f.motion.dispatchEvent(new f.win.Event('change'));
  f.pointer(f.win, 'pointermove', 900, 300);
  assert.equal(f.frames.size, 0); assert.equal(f.timers.size, 0);
  stop(); f.dom.window.close();
});

test('mouse/touch dragging clamps to viewport, persists position, and supports reset/keyboard', async () => {
  const {startEyeTracker} = await source('eye-tracker');
  const f = fixture(), stop = startEyeTracker(f.eye, f.win);
  const initial = f.pos();
  assert.ok(initial.x > 1200 && initial.y > 650);
  assert.ok(initial.y + 100 < 900 - 60, 'leave space for Back to top');
  f.pointer(f.eye, 'pointerdown', initial.x + 30, initial.y + 30, {pointerType:'touch'});
  f.pointer(f.win, 'pointermove', -500, -500, {pointerType:'touch'});
  assert.equal(f.pos().x, 16); assert.equal(f.pos().y, 16);
  f.pointer(f.win, 'pointerup', -500, -500, {pointerType:'touch'});
  assert.equal(f.eye._pointer, null);
  assert.deepEqual(JSON.parse(f.win.localStorage.getItem(key)), {x:0, y:0});
  f.press('ArrowRight'); assert.equal(f.pos().x, 26);
  f.press('ArrowDown'); assert.equal(f.pos().y, 26);
  f.press('Home'); assert.deepEqual(f.pos(), initial);
  assert.equal(f.win.localStorage.getItem(key), null);
  f.pointer(f.eye, 'pointerdown', initial.x, initial.y);
  f.pointer(f.win, 'pointermove', 9999, 9999);
  f.pointer(f.win, 'pointercancel', 9999, 9999);
  assert.ok(f.pos().x + 100 <= 1440 && f.pos().y + 100 <= 900);
  assert.equal(f.eye.classList.contains('is-dragging'), false);
  const saved = f.win.localStorage.getItem(key);
  const mobile = fixture({width:390, height:844, saved});
  const stopMobile = startEyeTracker(mobile.eye, mobile.win);
  assert.ok(mobile.pos().x + 76 <= 390 && mobile.pos().y + 76 <= 844);
  mobile.win.innerWidth = 844; mobile.win.innerHeight = 390;
  mobile.win.dispatchEvent(new mobile.win.Event('resize'));
  assert.ok(mobile.pos().x + 76 <= 844 && mobile.pos().y + 76 <= 390);
  stop(); stopMobile(); f.dom.window.close(); mobile.dom.window.close();
});

test('invalid/unavailable storage and secondary pointers cannot break the floating control', async () => {
  const {startEyeTracker} = await source('eye-tracker');
  for (const saved of ['{', 'null', '{"x":"bad","y":0}', '{"x":10,"y":-10}']) {
    const f = fixture({saved}), stop = startEyeTracker(f.eye, f.win);
    assert.ok(Number.isFinite(f.pos().x) && Number.isFinite(f.pos().y));
    const initial = f.pos();
    f.pointer(f.eye, 'pointerdown', initial.x, initial.y, {isPrimary:false});
    f.pointer(f.win, 'pointermove', 0, 0);
    assert.deepEqual(f.pos(), initial);
    stop(); f.dom.window.close();
  }
  const f = fixture();
  Object.defineProperty(f.win, 'localStorage', {get() { throw new Error('unavailable'); }});
  const stop = startEyeTracker(f.eye, f.win);
  assert.doesNotThrow(() => { f.press('ArrowLeft'); f.press('Home'); });
  stop(); assert.equal(f.frames.size, 0); assert.equal(f.timers.size, 0);
  f.dom.window.close();
});

test('eye stays draggable inside nested dialogs and survives their content cleanup', async () => {
  const {startEyeTracker} = await source('eye-tracker');
  const f = fixture(), stop = startEyeTracker(f.eye, f.win);
  f.win.eval(fs.readFileSync(path.join(root, 'assets/runtime.js'), 'utf8'));
  const dialogs = f.win.PortfolioRuntime.createDialogs();
  const modal = f.doc.getElementById('modal'), lightbox = f.doc.getElementById('lightbox');
  modal.innerHTML = '<button>Close</button>';
  dialogs.show(modal, 'Work');
  assert.equal(f.eye.parentElement, modal); assert.equal(f.eye.inert, false);
  f.eye.focus(); const initial = f.pos(); f.press('ArrowLeft');
  assert.equal(f.doc.activeElement, f.eye); assert.equal(f.pos().x, initial.x - 10);
  let navigations = 0;
  lightbox.innerHTML = '<button>Close</button>';
  dialogs.show(lightbox, 'Image', () => navigations++);
  f.eye.focus(); f.press('ArrowLeft');
  assert.equal(navigations, 0, 'moving the eye must not switch the lightbox image');
  assert.equal(f.eye.parentElement, lightbox);
  dialogs.close(lightbox); assert.equal(f.eye.parentElement, modal);
  dialogs.close(modal); assert.equal(f.eye.parentElement, f.doc.body);
  assert.ok(f.eye.isConnected); assert.equal(f.eye.inert, false);
  stop(); f.dom.window.close();
});

test('official Orb renders nonblank moving frames and exits after DOM readiness, without window.load', async () => {
  const {startPageLoader} = await source('page-loader');
  const f = fixture(), stop = startPageLoader(f.loader, f.win);
  assert.equal(f.loader.hidden, false); assert.equal(f.frames.size, 1);
  const before = Buffer.from(f.surface.getContext('2d').getImageData(0, 0, 128, 128).data);
  assert.ok(before.some((value, index) => index % 4 === 3 && value > 0));
  f.tick(140);
  const after = Buffer.from(f.surface.getContext('2d').getImageData(0, 0, 128, 128).data);
  assert.notDeepEqual(after, before);
  f.doc.dispatchEvent(new f.win.Event('DOMContentLoaded'));
  f.tick(200);
  assert.equal(f.loader.classList.contains('is-leaving'), true);
  assert.equal(f.frames.size, 0);
  f.tick(180); assert.equal(f.loader.hidden, true); assert.equal(f.timers.size, 0);
  stop(); f.dom.window.close();
});

test('loader has a hard deadline and pauses in hidden/reduced-motion states', async () => {
  const {startPageLoader} = await source('page-loader');
  const f = fixture(), stop = startPageLoader(f.loader, f.win);
  f.hidden(true); assert.equal(f.frames.size, 0);
  f.hidden(false); assert.equal(f.frames.size, 1);
  f.motion.matches = true; f.motion.dispatchEvent(new f.win.Event('change'));
  assert.equal(f.frames.size, 0);
  f.tick(2501); f.tick(1);
  assert.equal(f.loader.hidden, true);
  assert.equal(f.frames.size, 0); assert.equal(f.timers.size, 0);
  stop(); f.dom.window.close();
  const noCanvas = fixture({canvas:false});
  startPageLoader(noCanvas.loader, noCanvas.win);
  assert.equal(noCanvas.loader.hidden, true); assert.equal(noCanvas.timers.size, 0);
  noCanvas.dom.window.close();
});

test('no-JS markup fails open, and the shipped standalone bundle initializes without React', () => {
  const f = fixture();
  assert.equal(f.loader.hidden, true); assert.equal(f.eye.hidden, true);
  f.win.eval(fs.readFileSync(path.join(root, 'assets/effects.js'), 'utf8'));
  assert.equal(f.eye.hidden, false); assert.equal(f.loader.hidden, false);
  assert.equal(f.win.React, undefined);
  assert.match(css, /loader-failsafe 0s 4s/);
  assert.match(css, /touch-action: none !important/);
  f.tick(2700); f.tick(200); f.hidden(true);
  assert.equal(f.frames.size, 0); assert.equal(f.timers.size, 0);
  f.dom.window.close();
});

test('render effect assets for visual inspection at desktop/mobile sizes', async () => {
  const {startEyeTracker} = await source('eye-tracker');
  const {startPageLoader} = await source('page-loader');
  const output = createCanvas(640, 270), context = output.getContext('2d');
  context.fillStyle = '#080808'; context.fillRect(0, 0, 640, 270);
  const artifacts = path.join(root, '.test-artifacts');
  fs.mkdirSync(artifacts, {recursive:true});
  for (const [i, width] of [1440, 390].entries()) {
    const f = fixture({width}), stopEye = startEyeTracker(f.eye, f.win), stopLoader = startPageLoader(f.loader, f.win);
    f.pointer(f.win, 'pointermove', 20, 40);
    for (let frame = 0; frame < 30; frame++) f.tick();
    const svg = f.eye.querySelector('svg').outerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" ').replace('class="eye-body"', 'fill="#292929" stroke="#494949" stroke-width="0.7"');
    const image = await loadImage(Buffer.from(svg));
    const size = width > 640 ? 100 : 76;
    context.drawImage(image, 60 + i * 300, 40, size, size);
    context.drawImage(f.surface, 190 + i * 300, 55, 64, 64);
    context.fillStyle = '#bcbcbc'; context.font = '14px sans-serif';
    context.fillText(width > 640 ? 'Desktop / 100px' : 'Mobile / 76px', 60 + i * 300, 185);
    const pixels = context.getImageData(60 + i * 300, 40, size, size).data;
    assert.ok(pixels.some((value, index) => index % 4 !== 3 && value > 100), 'eyes must render visible white pixels');
    stopEye(); stopLoader(); f.dom.window.close();
  }
  fs.writeFileSync(path.join(artifacts, 'effects-render.png'), output.toBuffer('image/png'));
});
