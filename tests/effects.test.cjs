const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {JSDOM} = require('jsdom');
const {createCanvas, loadImage} = require('@napi-rs/canvas');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'keyboards.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/effects.css'), 'utf8');
const source = name => import(pathToFileURL(path.join(root, 'src/effects', name + '.mjs')));
const key = 'portfolio-eye-position-v1';

function fixture({width = 1440, height = 900, reduced = false, saved, canvas = true} = {}) {
  const markup = html.slice(html.indexOf('  <div id="pageLoader"'), html.indexOf('  <script defer src="assets/effects.js'));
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
  win.HTMLElement.prototype.getClientRects = function () { return this.closest('[hidden]') ? [] : [this.getBoundingClientRect()]; };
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

test('pointer focus has no rectangular outline while keyboard focus retains a shape highlight', async () => {
  const {startEyeTracker} = await source('eye-tracker');
  const f = fixture(), stop = startEyeTracker(f.eye, f.win);
  const p = f.pos();
  f.pointer(f.eye, 'pointerdown', p.x + 20, p.y + 20);
  assert.equal(f.doc.activeElement, f.eye);
  assert.equal(f.eye.hasAttribute('data-pointer-focus'), true);
  assert.equal(f.win.getComputedStyle(f.eye).outline, 'none');
  assert.equal(f.eye.querySelector('.eye-body').matches('#eyeTracker:focus-visible:not([data-pointer-focus]) .eye-body'), false);
  f.pointer(f.win, 'pointerup', p.x + 20, p.y + 20);
  assert.equal(f.eye.hasAttribute('data-pointer-focus'), true);
  f.press('ArrowLeft');
  assert.equal(f.eye.hasAttribute('data-pointer-focus'), false);
  assert.match(css, /#eyeTracker:focus-visible:not\(\[data-pointer-focus\]\) \.eye-body/);
  stop(); f.dom.window.close();
});

test('double click toggles five contact buttons; outside click and Escape close without moving the eye', async () => {
  const {startEyeTracker} = await source('eye-tracker');
  const f = fixture(), stop = startEyeTracker(f.eye, f.win);
  const menu = f.doc.getElementById('eyeContacts'), initial = f.pos();
  const double = () => f.eye.dispatchEvent(new f.win.MouseEvent('dblclick', {bubbles:true, cancelable:true}));
  double();
  assert.equal(menu.hidden, false);
  assert.equal(menu.querySelectorAll('[data-eye-contact]').length, 5);
  assert.equal(f.eye.getAttribute('aria-expanded'), 'true');
  assert.deepEqual(f.pos(), initial);
  double(); assert.equal(menu.hidden, true);
  double(); f.pointer(f.doc.body, 'pointerdown', 10, 10);
  assert.equal(menu.hidden, true);
  f.eye.focus(); f.press('Enter');
  assert.equal(menu.hidden, false);
  assert.equal(f.doc.activeElement, menu.querySelector('button'));
  f.doc.activeElement.dispatchEvent(new f.win.KeyboardEvent('keydown', {key:'ArrowRight', bubbles:true, cancelable:true}));
  assert.equal(f.doc.activeElement.dataset.eyeContact, 'email');
  f.doc.activeElement.dispatchEvent(new f.win.KeyboardEvent('keydown', {key:'Escape', bubbles:true, cancelable:true}));
  assert.equal(menu.hidden, true); assert.equal(f.doc.activeElement, f.eye);
  stop(); f.dom.window.close();
});

test('mobile double tap opens once, while dragging or cancelled touches never open the contacts', async () => {
  const {startEyeTracker} = await source('eye-tracker');
  const f = fixture({width:390, height:844}), stop = startEyeTracker(f.eye, f.win);
  const menu = f.doc.getElementById('eyeContacts');
  const tap = () => {
    const p = f.pos();
    f.pointer(f.eye, 'pointerdown', p.x + 30, p.y + 30, {pointerType:'touch'});
    f.pointer(f.win, 'pointerup', p.x + 30, p.y + 30, {pointerType:'touch'});
  };
  tap(); assert.equal(menu.hidden, true);
  f.tick(150); tap(); assert.equal(menu.hidden, false);
  f.eye.dispatchEvent(new f.win.MouseEvent('dblclick', {bubbles:true}));
  assert.equal(menu.hidden, false, 'synthetic mobile dblclick must not toggle twice');
  f.pointer(f.doc.body, 'pointerdown', 1, 1);
  f.tick(600);
  let p = f.pos();
  f.pointer(f.eye, 'pointerdown', p.x, p.y, {pointerType:'touch'});
  f.pointer(f.win, 'pointermove', p.x - 20, p.y - 20, {pointerType:'touch'});
  f.tick(700);
  f.pointer(f.win, 'pointerup', p.x - 20, p.y - 20, {pointerType:'touch'});
  f.eye.dispatchEvent(new f.win.MouseEvent('dblclick', {bubbles:true}));
  assert.equal(menu.hidden, true);
  f.tick(600); tap();
  p = f.pos();
  f.pointer(f.eye, 'pointerdown', p.x + 30, p.y + 30, {pointerType:'touch'});
  f.pointer(f.win, 'pointercancel', p.x + 30, p.y + 30, {pointerType:'touch'});
  tap(); assert.equal(menu.hidden, true);
  stop(); f.dom.window.close();
});

test('contact fan stays inside desktop/mobile viewport corners without overlapping itself or the eye', async () => {
  const {contactPositions} = await source('eye-contacts');
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1440, 900]]) {
    const size = width <= 640 ? 76 : 100;
    const bounds = {left:16, top:16, right:width - size - 16, bottom:height - size - 16};
    for (const x of [bounds.left, (bounds.left + bounds.right) / 2, bounds.right]) {
      for (const y of [bounds.top, (bounds.top + bounds.bottom) / 2, bounds.bottom]) {
        const points = contactPositions({x, y, size, bounds});
        for (const [i, p] of points.entries()) {
          assert.ok(p.x >= bounds.left - 0.01 && p.y >= bounds.top - 0.01);
          assert.ok(p.x + 44 <= width - 16 + 0.01 && p.y + 44 <= height - 16 + 0.01);
          assert.ok(p.x + 44 <= x || p.x >= x + size || p.y + 44 <= y || p.y >= y + size, `eye overlap: ${width} ${height} ${x} ${y} ${i}`);
          for (const other of points.slice(i + 1)) assert.ok(Math.hypot(p.x - other.x, p.y - other.y) >= 48);
        }
      }
    }
  }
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

test('the Orb animates from entry and waits for a slow image decode before revealing the page', async () => {
  const {startPageLoader} = await source('page-loader');
  const f = fixture(), stop = startPageLoader(f.loader, f.win);
  const image = f.doc.createElement('img');
  image.setAttribute('data-opening-art','');
  image.src = '/hero.webp';
  let decoded;
  image.decode = () => new Promise(resolve => { decoded = resolve; });
  f.doc.body.append(image);
  f.doc.dispatchEvent(new f.win.Event('DOMContentLoaded'));
  assert.equal(f.loader.hidden, false);
  assert.equal(f.frames.size, 1);
  const before = Buffer.from(f.surface.getContext('2d').getImageData(0, 0, 128, 128).data);
  assert.ok(before.some((value, index) => index % 4 === 3 && value > 0));
  f.tick(140);
  const after = Buffer.from(f.surface.getContext('2d').getImageData(0, 0, 128, 128).data);
  assert.notDeepEqual(after, before);
  f.tick(2400);
  image.dispatchEvent(new f.win.Event('load'));
  assert.equal(f.loader.classList.contains('is-leaving'), false);
  decoded(); await Promise.resolve();
  assert.equal(f.loader.classList.contains('is-leaving'), true);
  assert.equal(f.frames.size, 0);
  f.tick(240); assert.equal(f.loader.hidden, true); assert.equal(f.timers.size, 0);
  stop(); f.dom.window.close();
});

test('all five pages paint the same entrance and a cached cover still gets 2.2 seconds', async () => {
  const {startPageLoader} = await source('page-loader');
  const signatures = new Set();
  for (const name of ['index','keyboards','aigc','motion','nothing']) {
    const dom = new JSDOM(fs.readFileSync(path.join(root, name+'.html'), 'utf8'));
    const doc = dom.window.document;
    assert.equal(doc.querySelectorAll('#pageLoader').length, 1);
    signatures.add(doc.querySelector('#pageLoader').outerHTML);
    assert.match(doc.head.querySelector('script').textContent, /classList.add\('page-entering'\)/);
    assert.equal(doc.querySelectorAll('[data-opening-art],[data-opening-poster],[data-opening-frame]').length, 1);
    dom.window.close();
  }
  assert.equal(signatures.size, 1);
  const f = fixture();
  f.doc.body.insertAdjacentHTML('beforeend','<iframe data-opening-frame data-cover-ready="true"></iframe>');
  const stop = startPageLoader(f.loader,f.win);
  f.doc.dispatchEvent(new f.win.Event('DOMContentLoaded'));
  f.tick(2199);
  assert.equal(f.loader.hidden,false);
  assert.equal(f.loader.classList.contains('is-leaving'),false);
  f.tick(2);
  assert.ok(f.loader.classList.contains('is-leaving'));
  f.tick(240);
  assert.equal(f.loader.hidden,true);
  stop(); f.dom.window.close();
});

test('navigating shows the loader immediately, carries over elapsed time and replays on history restoration', async () => {
  const {startPageLoader} = await source('page-loader');
  const f = fixture();
  f.win.Date.now = () => 1700000000000 + f.win.performance.now();
  Object.defineProperty(f.doc, 'readyState', {value:'complete', configurable:true});
  const stop = startPageLoader(f.loader,f.win);
  f.tick(2300); f.tick(240);
  f.doc.body.insertAdjacentHTML('beforeend','<header><nav><a id="section" href="#selected">Selected</a><a id="other" href="nothing.html#s06">NOTHING</a></nav></header>');
  const click = (id,options={}) => f.doc.getElementById(id).dispatchEvent(new f.win.MouseEvent('click',{bubbles:true,...options}));
  click('section');click('other',{ctrlKey:true});assert.equal(f.loader.hidden,true);
  click('other');assert.equal(f.loader.hidden,false);
  const key = 'portfolio-navigation-start';
  assert.equal(JSON.parse(f.win.sessionStorage.getItem(key))[0],'/nothing');
  stop();
  f.dom.reconfigure({url:'https://portfolio.test/nothing#s06'});
  f.tick(800);
  const finish = startPageLoader(f.loader,f.win);
  f.tick(1399);assert.ok(!f.loader.classList.contains('is-leaving'));
  f.tick(2);assert.ok(f.loader.classList.contains('is-leaving'));
  f.tick(240);assert.equal(f.loader.hidden,true);
  f.win.dispatchEvent(new f.win.PageTransitionEvent('pageshow',{persisted:true}));
  f.tick(2000);assert.ok(!f.loader.hidden && !f.loader.classList.contains('is-leaving'));
  f.tick(205);f.tick(240);assert.equal(f.loader.hidden,true);
  finish(); f.dom.window.close();
});

test('loader releases a stalled cover, respects reduced motion and also completes without Canvas', async () => {
  const {startPageLoader} = await source('page-loader');
  const f = fixture();
  f.doc.body.insertAdjacentHTML('beforeend','<iframe data-opening-frame></iframe>');
  const stop = startPageLoader(f.loader, f.win);
  f.doc.dispatchEvent(new f.win.Event('DOMContentLoaded'));
  f.hidden(true); assert.equal(f.frames.size, 0);
  f.hidden(false); assert.equal(f.frames.size, 1);
  f.motion.matches = true; f.motion.dispatchEvent(new f.win.Event('change'));
  assert.equal(f.frames.size, 0);
  f.tick(5999); assert.equal(f.loader.hidden,false);
  f.tick(2); assert.equal(f.loader.hidden,true);
  assert.equal(f.frames.size, 0); assert.equal(f.timers.size, 0);
  stop(); f.dom.window.close();
  const noCanvas = fixture({canvas:false});
  const reset = startPageLoader(noCanvas.loader, noCanvas.win);
  noCanvas.doc.dispatchEvent(new noCanvas.win.Event('DOMContentLoaded'));
  assert.equal(noCanvas.loader.hidden,false); assert.equal(noCanvas.frames.size,0);
  noCanvas.tick(2200); noCanvas.tick(240); assert.equal(noCanvas.loader.hidden,true);
  reset(); noCanvas.dom.window.close();
});

test('an isolated file preview uses document load when the iframe cannot signal its parent', async () => {
  const {startPageLoader} = await source('page-loader');
  const f = fixture();
  const frame = f.doc.createElement('iframe');
  frame.setAttribute('data-opening-frame','');
  f.doc.body.append(frame);
  Object.defineProperty(frame,'contentDocument',{value:null});
  const stop = startPageLoader(f.loader,f.win);
  f.doc.dispatchEvent(new f.win.Event('DOMContentLoaded'));
  f.tick(400);
  f.win.dispatchEvent(new f.win.Event('load'));
  f.tick(1800);f.tick(240);
  assert.equal(f.loader.hidden,true);
  stop(); f.dom.window.close();
});

test('no-JS markup fails open, and the shipped standalone bundle initializes without React', () => {
  const f = fixture();
  assert.equal(f.loader.hidden, true); assert.equal(f.eye.hidden, true);
  f.win.eval(fs.readFileSync(path.join(root, 'assets/effects.js'), 'utf8'));
  assert.equal(f.eye.hidden, false); assert.equal(f.loader.hidden, false);
  assert.equal(f.win.React, undefined);
  assert.match(css, /loader-failsafe 0s 7s/);
  assert.match(css, /touch-action: none !important/);
  f.tick(6100); f.tick(250); f.hidden(true);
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

test('render the five local contact icons around desktop/mobile eyes', async () => {
  const {startEyeTracker} = await source('eye-tracker');
  const output = createCanvas(640, 340), ctx = output.getContext('2d');
  ctx.fillStyle = '#080808'; ctx.fillRect(0, 0, 640, 340);
  for (const [column, width] of [1440, 390].entries()) {
    const f = fixture({width}), stop = startEyeTracker(f.eye, f.win);
    f.eye.dispatchEvent(new f.win.MouseEvent('dblclick', {bubbles:true}));
    const offsetX = column * 320 + 320 - width, offsetY = 340 - f.win.innerHeight;
    const svg = f.eye.querySelector('svg').outerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" ').replace('class="eye-body"', 'fill="#292929" stroke="#494949" stroke-width="0.7"');
    const eyeImage = await loadImage(Buffer.from(svg));
    const size = width <= 640 ? 76 : 100;
    ctx.drawImage(eyeImage, f.pos().x + offsetX, f.pos().y + offsetY, size, size);
    for (const button of f.doc.querySelectorAll('[data-eye-contact]')) {
      const x = parseFloat(button.style.left) + offsetX, y = parseFloat(button.style.top) + offsetY;
      const img = button.querySelector('img'), symbol = img.classList.contains('contact-symbol');
      const icon = await loadImage(path.join(root, img.getAttribute('src')));
      ctx.filter = symbol ? 'brightness(0) invert(1)' : 'none';
      ctx.drawImage(icon, x + (symbol ? 10 : 8), y + (symbol ? 10 : 8), symbol ? 24 : 28, symbol ? 24 : 28);
      ctx.filter = 'none';
    }
    stop(); f.dom.window.close();
  }
  const artifacts = path.join(root, '.test-artifacts');
  fs.mkdirSync(artifacts, {recursive:true});
  fs.writeFileSync(path.join(artifacts, 'eye-contacts.png'), output.toBuffer('image/png'));
});
