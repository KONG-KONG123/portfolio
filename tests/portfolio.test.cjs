const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {pathToFileURL} = require('node:url');
const vm = require('node:vm');
const {JSDOM} = require('jsdom');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const inlineScript = fs.readFileSync(path.join(root, 'assets/portfolio.js'), 'utf8');

function localAssetPath(ref) {
  const url = new URL(ref, 'https://portfolio.test/');
  assert.equal(url.origin, 'https://portfolio.test', ref);
  return decodeURIComponent(url.pathname.slice(1));
}

// DOM-only tests: no browser, network, video decoding, layout engine or WebGL.
function boot({mobile = false, reduced = false, effects = false, saveData = false, page = 'keyboards', protocol = 'https:'} = {}) {
  const filename = page === 'home' ? 'index.html' : `${page}.html`;
  const markup = fs.readFileSync(path.join(root, filename), 'utf8');
  const dom = new JSDOM(markup, {runScripts:'outside-only', pretendToBeVisual:true, url:`${protocol}//portfolio.test/${filename}`});
  const {window} = dom;
  const {document} = window;
  if (saveData) Object.defineProperty(window.navigator, 'connection', {configurable:true, value:{saveData:true}});
  const frames = new Map(), observers = [], mediaQueries = new Map(), idle = [];
  let frameId = 0, time = 0;
  Object.defineProperty(window.HTMLElement.prototype, 'inert', {
    get() { return this.hasAttribute('inert'); },
    set(value) { this.toggleAttribute('inert', !!value); }
  });
  window.HTMLElement.prototype.getBoundingClientRect = function () {
    return {x:0, y:0, left:0, top:0, right:1200, bottom:600, width:1200, height:600};
  };
  window.HTMLElement.prototype.getClientRects = function () { return this.closest('[hidden]') ? [] : [this.getBoundingClientRect()]; };
  window.HTMLElement.prototype.setPointerCapture = function (id) { this._pointer = id; };
  window.HTMLElement.prototype.hasPointerCapture = function (id) { return this._pointer === id; };
  window.HTMLElement.prototype.releasePointerCapture = function () { this._pointer = null; };
  window.HTMLMediaElement.prototype.play = function () { this._played = true; return Promise.resolve(); };
  window.HTMLMediaElement.prototype.pause = function () { this._paused = true; };
  window.HTMLMediaElement.prototype.load = function () { this._released = !this.hasAttribute('src'); };
  window.requestAnimationFrame = fn => { const id = ++frameId; frames.set(id, fn); return id; };
  window.cancelAnimationFrame = id => frames.delete(id);
  window.requestIdleCallback = fn => { idle.push(fn); return idle.length; };
  window.scrollTo = () => {};
  window.matchMedia = query => {
    if (!mediaQueries.has(query)) {
      const target = new window.EventTarget();
      target.matches = query.includes('pointer: fine') ? !mobile : query.includes('640') ? mobile : reduced;
      mediaQueries.set(query, target);
    }
    return mediaQueries.get(query);
  };
  window.IntersectionObserver = class {
    constructor(callback, options) { this.callback = callback; this.options = options; this.targets = new Set(); observers.push(this); }
    observe(target) { this.targets.add(target); }
    unobserve(target) { this.targets.delete(target); }
    disconnect() { this.targets.clear(); }
    emit(target, visible) { this.callback([{target, isIntersecting:visible}]); }
  };
  window.ResizeObserver = class { observe() {} disconnect() {} };
  const context = dom.getInternalVMContext();
  for (const file of ['assets/media-info.js', 'assets/runtime.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, {filename:file});
  }
  if (effects) {
    const style = document.createElement('style');
    style.textContent = ['assets/site.css', 'assets/effects.css', 'assets/pages.css', `assets/pages/${page}.css`].map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
    document.head.append(style);
    window.HTMLCanvasElement.prototype.getContext = () => null;
    vm.runInContext(fs.readFileSync(path.join(root, 'assets/effects.js'), 'utf8'), context, {filename:'assets/effects.js'});
  }
  for (const file of ['assets/portfolio-data.js', ...(page === 'home' ? ['assets/folder-images.js'] : []), ...Array.from(document.querySelectorAll('script[data-motion-script]'), el => localAssetPath(el.getAttribute('src'))), `assets/pages/${page}.js`, 'assets/portfolio.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, {filename:file});
  }
  const evaluate = code => vm.runInContext(code, context);
  document.dispatchEvent(new window.Event('DOMContentLoaded'));
  const tick = () => {
    time += 16;
    const pending = [...frames.values()]; frames.clear();
    pending.forEach(fn => fn(time));
  };
  const visible = (target, value) => {
    for (const observer of [...observers]) if (observer.targets.has(target)) observer.emit(target, value);
  };
  const key = (value, shiftKey = false) => document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', {key:value, shiftKey, bubbles:true, cancelable:true}));
  return {dom, window, document, frames, observers, mediaQueries, idle, evaluate, tick, visible, key};
}

require('./aigc-journal.cjs')(boot, root);

require('./motion-screening.cjs')(boot, root);

test('all project entries render on their own pages, with posters and no initial video elements', () => {
  for (const [page, count] of [['keyboards', 6], ['aigc', 7]]) {
  const app = boot({page});
  assert.equal(app.document.querySelectorAll('.work,[data-journal-project]').length, count);
  assert.equal(app.evaluate('works.length'), 27);
  assert.equal(app.document.querySelectorAll('video').length, 0);
  app.dom.window.close();
  }
});

test('every gallery image has dimensions and local media exists', () => {
  for (const page of ['keyboards', 'aigc']) {
  const app = boot({page});
  for (const opener of app.document.querySelectorAll('.work,[data-journal-project]')) {
    opener.click();
    for (const image of app.document.querySelectorAll('.gallery img')) {
      assert.ok(Number(image.getAttribute('width')) > 0);
      assert.ok(Number(image.getAttribute('height')) > 0);
    }
    app.window.closeModal();
  }
  for (const [src, info] of Object.entries(app.window.PORTFOLIO_MEDIA)) {
    assert.ok(fs.existsSync(path.join(root, src)), src);
    if (info.poster) assert.ok(fs.existsSync(path.join(root, info.poster)), info.poster);
  }
  for (const image of app.evaluate('domeImagePool()')) {
    assert.ok(fs.existsSync(path.join(root, decodeURIComponent(image.src))), image.src);
    assert.ok(fs.existsSync(path.join(root, decodeURIComponent(image.thumb))), image.thumb);
  }
  app.dom.window.close();
  }
});

test('nested dialogs trap focus, retain lightbox controls, and restore the opener', () => {
  const app = boot();
  const {document} = app;
  const card = document.querySelector('.work'); card.focus(); card.click();
  assert.equal(document.querySelector('#app').inert, true);
  const gallery = document.querySelector('[data-lightbox-src]'); gallery.focus(); gallery.click();
  const lightbox = document.querySelector('#lightbox');
  assert.equal(lightbox.getAttribute('role'), 'dialog');
  const next = lightbox.querySelector('.lightbox-next'); next.focus();
  const before = lightbox.querySelector('img').src;
  app.key('ArrowRight');
  assert.notEqual(lightbox.querySelector('img').src, before);
  assert.equal(document.activeElement, next);
  app.key('Tab');
  assert.equal(document.activeElement, lightbox.querySelector('.close'));
  app.key('Tab', true);
  assert.equal(document.activeElement, next);
  app.key('Escape');
  assert.equal(document.activeElement, gallery);
  assert.equal(document.querySelector('#modal').inert, false);
  assert.equal(document.body.style.getPropertyValue('overflow-y'), 'hidden');
  app.key('Escape');
  assert.equal(document.activeElement, card);
  assert.equal(document.querySelector('#app').inert, false);
  assert.equal(document.body.style.getPropertyValue('overflow-y'), '');
  app.dom.window.close();
});

test('mobile and reduced motion skip heavy effects; contact dialogs remain usable', () => {
  for (const options of [{mobile:true}, {reduced:true}]) {
    const app = boot({...options, page:'home'});
    assert.equal(app.idle.length, 0);
    assert.equal(app.document.querySelectorAll('.dome-gallery,.lanyard-wrapper,.char').length, 0);
    const button = app.document.querySelector('#heroWechat'); button.focus(); button.click();
    assert.ok(app.document.querySelector('.wechat-close'));
    assert.equal(app.document.documentElement.style.getPropertyPriority('overflow-y'), 'important');
    app.key('Escape');
    assert.equal(app.document.activeElement, button);
    assert.equal(app.document.body.style.getPropertyValue('overflow-y'), options.mobile ? 'auto' : '');
    app.dom.window.close();
  }
});

test('visibility lifecycle stops on scroll, hidden tab, dialog and reduced-motion change', () => {
  const app = boot(), target = app.document.createElement('div'), changes = [];
  app.document.body.append(target);
  const watcher = app.window.PortfolioRuntime.watchVisibility(target, active => changes.push(active));
  app.visible(target, true); app.visible(target, true);
  assert.deepEqual(changes, [true]);
  app.visible(target, false); app.visible(target, true);
  Object.defineProperty(app.document, 'hidden', {configurable:true, value:true});
  app.document.dispatchEvent(new app.window.Event('visibilitychange'));
  assert.equal(watcher.active, false);
  Object.defineProperty(app.document, 'hidden', {configurable:true, value:false});
  app.document.dispatchEvent(new app.window.Event('visibilitychange'));
  app.window.openWechat(); assert.equal(watcher.active, false);
  app.window.closeWechat(); assert.equal(watcher.active, true);
  const motion = app.window.matchMedia('(prefers-reduced-motion: reduce)');
  motion.matches = true; motion.dispatchEvent(new app.window.Event('change'));
  assert.equal(watcher.active, false);
  motion.matches = false; motion.dispatchEvent(new app.window.Event('change'));
  watcher.destroy(); assert.equal(watcher.active, false);
  app.dom.window.close();
});

test('title settles with no queued frames and restarts only for pointer input', () => {
  const app = boot({page:'home'}), title = app.document.querySelector('[data-text-pressure]');
  app.tick(); app.visible(title, true); app.tick();
  assert.equal(app.frames.size, 0);
  app.window.dispatchEvent(new app.window.MouseEvent('pointermove', {clientX:50, clientY:50}));
  assert.equal(app.frames.size, 1);
  for (let i = 0; i < 160 && app.frames.size; i++) app.tick();
  assert.equal(app.frames.size, 0);
  app.visible(title, false);
  app.window.dispatchEvent(new app.window.MouseEvent('pointermove', {clientX:100, clientY:100}));
  assert.equal(app.frames.size, 0);
  app.dom.window.close();
});

test('dome uses thumbnails, pauses its RAF loop offscreen and opens originals by keyboard', () => {
  const app = boot({page:'home'}); app.tick();
  const dome = app.document.querySelector('.dome-gallery');
  app.visible(dome, true); app.visible(dome, true);
  assert.equal(dome.querySelectorAll('.dome-item').length, 192);
  assert.ok(app.frames.size > 0);
  app.tick();
  const button = dome.querySelector('.dome-item:not(.is-back) button');
  assert.match(button.querySelector('img').getAttribute('src'), /^_thumbs\//);
  app.visible(dome, false); assert.equal(app.frames.size, 0);
  app.visible(dome, true);
  button.focus(); button.click();
  assert.equal(app.document.querySelector('#lightbox img').getAttribute('src'), button.closest('.dome-item').dataset.src);
  assert.equal(app.frames.size, 0);
  app.key('Escape'); assert.ok(app.frames.size > 0);
  assert.equal(app.document.activeElement, button);
  app.dom.window.close();
});

test('dome pointer drag does not open a lightbox, but a single tap does', () => {
  const app = boot({page:'home'}); app.tick();
  const dome = app.document.querySelector('.dome-gallery');
  app.visible(dome, true); app.visible(dome, true);
  const button = dome.querySelector('.dome-item:not(.is-back) button');
  function pointer(type, x) {
    const event = new app.window.MouseEvent(type, {button:0, clientX:x, clientY:100, bubbles:true});
    Object.defineProperties(event, {pointerId:{value:1}, movementX:{value:10}});
    button.dispatchEvent(event);
  }
  pointer('pointerdown', 100); pointer('pointermove', 150); pointer('pointerup', 150);
  assert.equal(app.document.querySelector('#lightbox').classList.contains('open'), false);
  pointer('pointerdown', 150); pointer('pointerup', 150);
  assert.equal(app.document.querySelector('#lightbox').classList.contains('open'), true);
  assert.equal(app.frames.size, 0);
  app.dom.window.close();
});

test('lanyard RAF is cancelled and physics time resets after a long pause', () => {
  const start = inlineScript.indexOf('      let lastTime=performance.now(),accumulator=0,animationRAF=0;');
  const end = inlineScript.indexOf('      function resize()', start);
  assert.ok(start > 0 && end > start);
  let change, now = 0, next = 0, steps = 0, rendered = 0;
  const frames = new Map();
  const context = {
    performance:{now:() => now}, wrap:{},
    requestAnimationFrame:fn => { const id = ++next; frames.set(id, fn); return id; },
    cancelAnimationFrame:id => frames.delete(id),
    watchVisibility:(_, callback) => { change = callback; },
    MAX_FRAME_DT:0.04, FIXED_DT:1/60, MAX_STEPS_PER_FRAME:4,
    simulate:() => steps++, updateBandGeometry:() => {}, bandGeo:{},
    cardGroup:{position:{copy:() => {}}, rotation:{set:() => {}}},
    cardPos:{}, cardRot:{x:0, y:0, z:0},
    renderer:{render:() => rendered++}, scene:{}, camera:{},
    cardDragged:false
  };
  vm.runInNewContext(inlineScript.slice(start, end), context);
  change(true); assert.equal(frames.size, 1);
  const frame = [...frames.values()][0]; frames.clear(); now = 20; frame(now);
  assert.equal(rendered, 1); assert.equal(steps, 1);
  change(false); assert.equal(frames.size, 0);
  now = 100000; change(true);
  const resumed = [...frames.values()][0]; frames.clear(); now += 16; resumed(now);
  assert.equal(rendered, 2); assert.equal(steps, 1);
  change(false); assert.equal(frames.size, 0);
});

test('external stylesheet parses and all first-page menu previews use local thumbnails', () => {
  const css = require('rrweb-cssom');
  const sheet = fs.readFileSync(path.join(root, 'assets/site.css'), 'utf8');
  assert.ok(css.parse(sheet).cssRules.length > 0);
  const app = boot({page:'home'});
  for (const image of app.document.querySelectorAll('.flowing-img')) {
    const match = image.style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/);
    assert.ok(match, image.outerHTML);
    const src = match[1];
    assert.match(src, /^_thumbs\//);
    assert.ok(fs.existsSync(path.join(root, decodeURIComponent(src))));
  }
  for (const node of app.document.querySelectorAll('script[src],link[href]')) {
    const src = node.getAttribute('src') || node.getAttribute('href');
    assert.ok(fs.existsSync(path.join(root, src)), src);
  }
  app.dom.window.close();
});

test('floating eye integrates with the real page, styles, work/lightbox and contact dialogs', () => {
  const app = boot({effects:true});
  const eye = app.document.getElementById('eyeTracker');
  const styles = app.window.getComputedStyle(eye);
  assert.equal(eye.hidden, false);
  assert.equal(styles.position, 'fixed');
  assert.equal(styles.width, '100px');
  assert.equal(styles.backgroundColor, 'rgba(0, 0, 0, 0)');
  assert.equal(app.document.querySelectorAll('.work').length, 6);
  app.document.querySelector('.work[data-id="1"]').click();
  assert.equal(eye.parentElement.id, 'modal');
  eye.focus();
  const x = parseFloat(eye.style.left);
  app.key('ArrowLeft');
  assert.equal(parseFloat(eye.style.left), x - 10);
  app.document.querySelector('#modal [data-lightbox-src]').click();
  assert.equal(eye.parentElement.id, 'lightbox');
  const image = app.document.querySelector('#lightbox img').src;
  eye.focus(); app.key('ArrowRight');
  assert.equal(app.document.querySelector('#lightbox img').src, image);
  app.key('Tab');
  assert.equal(app.document.activeElement, app.document.querySelector('#lightbox .close'));
  app.key('Escape'); assert.equal(eye.parentElement.id, 'modal');
  app.key('Escape'); assert.equal(eye.parentElement, app.document.body);
  for (const open of [app.window.openWechat, app.window.openEmail]) {
    open();
    assert.equal(eye.parentElement.id, 'wechatModal');
    app.key('Escape');
    assert.equal(eye.parentElement, app.document.body);
    assert.equal(eye.inert, false);
  }
  assert.equal(app.document.querySelectorAll('video').length, 0);
  app.dom.window.close();
});

test('eye shortcuts reuse actual contact details and survive switching contact dialogs', () => {
  const app = boot({effects:true});
  const eye = app.document.getElementById('eyeTracker'), menu = app.document.getElementById('eyeContacts');
  const open = () => eye.dispatchEvent(new app.window.MouseEvent('dblclick', {bubbles:true, cancelable:true}));
  assert.equal(app.document.querySelector('#pageLoader .loader-content span').textContent, '\u6b63\u5728\u52a0\u8f7d\uff0c\u8bf7\u7a0d\u540e');
  for (const link of menu.querySelectorAll('a')) {
    assert.equal(link.href, app.evaluate(`profile.${link.dataset.eyeContact}`));
    assert.equal(link.target, '_blank');
    assert.equal(link.rel, 'noopener noreferrer');
    assert.ok(fs.existsSync(path.join(root, link.querySelector('img').getAttribute('src'))));
  }
  open(); assert.equal(menu.hidden, false);
  menu.querySelector('[data-eye-contact="wechat"]').click();
  assert.equal(menu.hidden, true);
  assert.match(app.document.querySelector('.wechat-id').textContent, /kongkongC4D/);
  assert.ok(app.document.querySelector('.qr-frame img').getAttribute('src').endsWith('wechat-qr.webp'));
  assert.equal(eye.parentElement.id, 'wechatModal');
  open();
  menu.querySelector('[data-eye-contact="email"]').click();
  assert.equal(app.document.querySelector('.email-address').textContent, '3501903303@qq.com');
  assert.equal(app.document.querySelector('.email-actions a').href, 'mailto:3501903303@qq.com');
  assert.equal(eye.isConnected, true); assert.equal(menu.isConnected, true);
  assert.equal(menu.parentElement.id, 'wechatModal');
  app.key('Escape');
  assert.equal(eye.parentElement, app.document.body);
  assert.equal(menu.parentElement, app.document.body);
  assert.equal(app.document.activeElement, eye);
  app.document.querySelector('.work[data-id="1"]').click();
  eye.focus(); open(); app.key('Escape');
  assert.equal(menu.hidden, true);
  assert.equal(app.document.getElementById('modal').classList.contains('open'), true);
  app.key('Escape');
  app.dom.window.close();
});

test('selected project removals remain in effect and the AIGC collection opens from the archive', () => {
  for (const mobile of [false, true]) {
    const app = boot({mobile, page:'keyboards'});
    assert.equal(app.document.querySelectorAll('.work.featured').length, 0);
    assert.equal(app.document.querySelectorAll('.kb-grid .kb-project').length, 5);
    for (const id of [5, 6, 7, 10, 14]) {
      assert.equal(app.evaluate(`works.some(work => work.id === ${id})`), false);
      assert.equal(app.document.querySelector(`.work[data-id="${id}"]`), null);
    }
    assert.deepEqual([...app.document.querySelectorAll('#rendering .work')].map(node => Number(node.dataset.id)), [1, 3, 2, 4, 8, 9]);
    assert.equal(app.document.querySelector('.kb-facts dd').textContent, '06');
    const aigc = boot({mobile, page:'aigc'});
    assert.equal(aigc.document.querySelector('.work-grid,.section-shell,.stat'), null);
    aigc.document.querySelector('#archive [data-journal-project="collection"]').click();
    assert.equal(aigc.document.querySelectorAll('#modal .gallery img').length, 7);
    aigc.dom.window.close();
    app.dom.window.close();
  }
});

test('keyboard editorial page uses real metadata, local art, reversible filters and six detail frames', async () => {
  const app = boot({page:'keyboards'});
  const {document} = app;
  const covers = [...document.querySelectorAll('.kb-project img')].map(img => decodeURIComponent(img.getAttribute('src')));
  const hero = document.querySelector('.kb-opening picture');
  for (const src of [hero.querySelector('img').getAttribute('src'),hero.querySelector('source').getAttribute('srcset')]) {
    assert.ok(!covers.includes(decodeURIComponent(src)));
    assert.ok(fs.existsSync(path.join(root, decodeURIComponent(src))));
  }
  assert.deepEqual([...document.querySelectorAll('.kb-facts dd')].map(n => n.textContent), ['06','159','2025']);
  for (const [filter, ids] of [['Personal',[9]],['Client',[3,2,4,8]],['All',[3,2,4,8,9]]]) {
    document.querySelector(`[data-filter="${filter}"]`).click();
    assert.equal(document.querySelector('.kb-filters [aria-pressed="true"]').dataset.filter, filter);
    assert.deepEqual([...document.querySelectorAll('.kb-grid article:not([hidden]) button')].map(b => +b.dataset.id),ids);
  }
  const detailButtons = [...document.querySelectorAll('.kb-film [data-detail]')];
  assert.equal(detailButtons.length,6);
  for (const [i, button] of detailButtons.entries()) {
    const src = decodeURIComponent(button.querySelector('img').getAttribute('src'));
    assert.ok(fs.existsSync(path.join(root,src)));
    button.focus(); button.click();
    const original = document.querySelector('#lightbox img').getAttribute('src');
    assert.equal(src, original);
    assert.equal(button.querySelector('img').getAttribute('loading'), 'lazy');
    assert.equal((await require('@napi-rs/canvas').loadImage(path.join(root,src))).width, 1920);
    assert.ok(fs.existsSync(path.join(root,original)));
    assert.equal(document.querySelector('.lightbox-count').textContent,`${i+1} / 6`);
    app.key('Escape');
    assert.equal(document.activeElement,button);
  }
  assert.equal(document.querySelector('.kb-next').getAttribute('href'),'aigc.html');
  assert.equal(document.querySelectorAll('.kb-credit').length,1);
  app.dom.window.close();
});

test('floating contact buttons use the corrected mail and WeChat symbols', () => {
  const app = boot();
  for (const [type, asset] of [['email', 'contact-mail.svg'], ['wechat', 'contact-wechat.svg']]) {
    const img = app.document.querySelector(`#eyeContacts [data-eye-contact="${type}"] img`);
    assert.equal(img.getAttribute('src'), `logo/${asset}`);
    assert.equal(img.classList.contains('contact-symbol'), true);
    const source = fs.readFileSync(path.join(root, 'logo', asset), 'utf8');
    assert.match(source, /viewBox="0 0 24 24"/);
    assert.doesNotMatch(source, /<script|<foreignObject|https?:\/\/(?!www\.w3\.org)/);
  }
  app.dom.window.close();
});

test('keyboard collection preserves original media and merges selected KICK and Air 75 HE images in a curated order', () => {
  const app = boot();
  const work = app.evaluate('works.find(work => work.id === 8)');
  assert.equal(work.title, '键盘零散');
  assert.equal(work.cover, '作品集文件/ec6456226552503.webp');
  const expected = [
    'ec6456226552503.webp', '场景23-1.webp', '国内预热二_50000_(0-00-00-03).webp',
    'oi场景0000_(0-00-00-00.webp', '场景_0000_(0-00-00-00)_3.webp', '场景lv_1-10000_(0-00-00-00).webp',
    '场景.webp', '详情角度30000_(0-00-00-00).webp', '场景2_0000_(0-00-00-00)_拷贝.webp', '场景 1.webp',
    '沙漠0058_(0-00-00-00).webp', '促销海报0000_(0-00-00-00).webp', '平铺2.webp', '热卖型号_0000_(0-00-00-00).webp',
    '宣发0068_(0-00-00-00).webp', '正试图3.webp', 'G80主图粉色Z0000_拷贝.webp', '场景0000_(0-00-00-00) 1.webp',
    '931275b8f0b47ae8a7429e080a624de.webp', '场景0001_(0-00-00-00).webp', '场景20000_(0-00-00-00).webp', '场景0000_(0-00-00-00).webp',
    '手托上2-10000_(0-00-00-00).webp', '手托.webp', '国内预热SAN__0000_(0-00-00-00)_5.webp', '预热拆解轴体0007_(0-00-00-00)2.webp',
    '轴体pro0000_(0-00-00-00).webp', '轴体gaming0000_(0-00-00-00).webp', '熊猫轴主图0000_(0-00-00-00).webp',
    '熊猫矮轴0000_(0-00-00-00).webp', '熊猫矮轴主图00000024_(0-00-00-00).webp', '熊猫轴盒子主图_0000_(0-00-00-00).webp',
    '80d4b460c6c624fb976b71fde99c20da_raw.mp4'
  ];
  assert.deepEqual(Array.from(work.images, src => decodeURIComponent(src).split('/').pop()), expected);
  assert.equal(new Set(work.images).size, expected.length);
  assert.equal(app.evaluate('works.some(work => work.id === 6)'), false);
  const button = app.document.querySelector('.work[data-id="8"]');
  assert.equal(button.querySelector('img').getAttribute('src'), work.cover);
  button.click();
  assert.equal(app.document.querySelector('#modal .modal-hero img').getAttribute('src'), work.cover);
  assert.deepEqual([...app.document.querySelectorAll('#modal .gallery img, #modal .gallery video')].map(el => el.getAttribute('src')), Array.from(work.images.slice(1)));
  assert.equal(app.document.querySelector('#modal .gallery video').preload, 'none');
  app.document.querySelector('#modal .gallery [data-lightbox-src]').click();
  assert.equal(decodeURIComponent(app.document.querySelector('#lightbox img').getAttribute('src')), '作品集文件/场景23-1.webp');
  app.dom.window.close();
});

test('floating contacts have no outer circles and retain full-size hit targets', () => {
  const app = boot({effects:true});
  for (const button of app.document.querySelectorAll('#eyeContacts [data-eye-contact]')) {
    const style = app.window.getComputedStyle(button);
    assert.equal(style.width, '44px');
    assert.equal(style.height, '44px');
    assert.equal(style.backgroundColor, 'rgba(0, 0, 0, 0)');
    assert.equal(style.borderTopWidth, '0px');
    assert.equal(style.boxShadow, 'none');
  }
  app.dom.window.close();
});

test('each entry links all five sections in order and marks its own link as current', () => {
  const entries = [
    ['Home', 'index.html'], ['Keyboards', 'keyboards.html'], ['AIGC', 'aigc.html'],
    ['Motion', 'motion.html'], ['NOTHING', 'nothing.html']
  ];
  for (const [label, file] of entries) {
    const document = JSDOM.fragment(fs.readFileSync(path.join(root, file), 'utf8'));
    const links = [...document.querySelectorAll('.site-header .nav a')];
    assert.deepEqual(links.map(a => [a.textContent, a.getAttribute('href')]), entries, file);
    assert.deepEqual(links.filter(a => a.getAttribute('aria-current') === 'page').map(a => a.textContent), [label], file);
  }
});

test('the NOTHING frame loads the complete English edition with a matching cache version', () => {
  const entry = path.join(root, 'nothing.html');
  const document = JSDOM.fragment(fs.readFileSync(entry, 'utf8'));
  const frame = document.querySelector('main iframe');
  assert.equal(frame.title, 'NOTHING Phone (2) Pro');
  assert.equal(frame.lang, 'en');
  const url = new URL(frame.getAttribute('src'), pathToFileURL(entry));
  const source = fs.readFileSync(url);
  assert.equal(url.searchParams.get('v'), createHash('sha256').update(source).digest('hex').slice(0, 8));
  const html = source.toString('utf8');
  const chapters = [...html.matchAll(/<section id="s(\d{2})"[^>]*>([\s\S]*?)<\/section>/g)];
  assert.deepEqual(chapters.map(match => Number(match[1])), Array.from({length: 23}, (_, i) => i + 1));
  assert.deepEqual(chapters.filter(match => match[2].includes('data-scroll-plate')).map(match => Number(match[1])),
    [1, 2, 4, 5, 6, 7, 8, 11, 12, 16, 17, 21, 22, 23]);
  assert.match(html, /<html lang="en">/);
  assert.doesNotMatch(html, /data-glyph-modes|glyph-pad|data-sound-btn|data-send-arrived|class="bub"/);
  assert.match(chapters[22][2], />Buy now</);
});

test('the NOTHING entry sizes the project even before external stylesheets load', () => {
  const dom = new JSDOM(fs.readFileSync(path.join(root, 'nothing.html'), 'utf8'));
  const {document, getComputedStyle} = dom.window;
  const frame = document.querySelector('main iframe');
  const layout = frame.closest('.nothing-layout');
  assert.equal(getComputedStyle(layout).position, 'fixed');
  assert.equal(getComputedStyle(layout).inset, '0');
  assert.equal(getComputedStyle(layout).display, 'grid');
  assert.equal(getComputedStyle(layout.querySelector('.site-header')).position, 'static');
  assert.equal(getComputedStyle(frame).width, '100%');
  assert.equal(getComputedStyle(frame).height, '100%');
  dom.window.close();
});

test('the portfolio galleries initialize with isolated content', () => {
  const pages = [['home', 'index.html', '首页', 0], ['keyboards', 'keyboards.html', '键盘', 6], ['aigc', 'aigc.html', 'AIGC', 7], ['motion', 'motion.html', '动画', 12]];
  for (const mobile of [false, true]) for (const [page, file, label, count] of pages) {
    const app = boot({page, mobile});
    assert.match(app.document.title, new RegExp(label));
    assert.equal(app.document.querySelectorAll('.work,[data-journal-project],.sr-feature-image,.sr-entry').length, count);
    assert.equal(app.document.querySelectorAll('.portfolio-section,.kb-page,.cj-cover,.sr-page').length, page === 'home' ? 0 : 1);
    assert.equal(app.document.querySelectorAll('h1').length, 1);
    assert.equal(app.document.querySelectorAll('.site-header').length, 1);
    assert.equal(app.document.querySelector('.site-logo').getAttribute('href'), 'index.html');
    const sheets = [...app.document.querySelectorAll('link[rel="stylesheet"]')];
    assert.ok(sheets.some(link => localAssetPath(link.getAttribute('href')) === `assets/pages/${page}.css`));
    for (const resource of app.document.querySelectorAll('script[src],link[rel="stylesheet"]')) {
      const src = resource.getAttribute('src') || resource.getAttribute('href');
      assert.ok(fs.existsSync(path.join(root, localAssetPath(src))), `${file} is missing ${src}`);
    }
    if (page !== 'home') {
      assert.equal(app.document.querySelector('.dome-gallery,.home-hero,.lanyard-wrapper,#pixelBlastBg'), null);
      assert.equal(app.document.querySelector('script[src="assets/folder-images.js"]'), null);
      assert.equal(app.idle.length, 0);
    }
    for (const anchor of app.document.querySelectorAll('a[href]')) {
      const href = anchor.getAttribute('href');
      if (!/^https?:/.test(href) && /\.html(?:#.*)?$/.test(href)) assert.ok(fs.existsSync(path.join(root, href.split('#')[0])));
      if (href.startsWith('#') && href.length > 1) assert.ok(app.document.querySelector(href));
    }
    app.window.openWechat(); app.key('Escape');
    app.window.openEmail(); app.key('Escape');
    app.dom.window.close();
  }
});

test('standalone pages initialize over file URLs without fetch, modules or server routing', () => {
  for (const page of ['home', 'keyboards', 'aigc', 'motion']) {
    const app = boot({page, protocol:'file:'});
    assert.equal(app.document.querySelector('script[type="module"]'), null);
    assert.ok(app.document.querySelector('#app').children.length);
    assert.equal(app.document.querySelector('.nav a').href, 'file://portfolio.test/index.html');
    app.dom.window.close();
  }
});

test('contact QR keeps its native ratio and close controls remain absolutely positioned', () => {
  for (const mobile of [false, true]) {
    const app = boot({mobile, effects:true});
    app.window.openWechat();
    const card = app.document.querySelector('.wechat-card');
    // Include the desktop glow class even when mobile skips the effect.
    card.classList.add('border-glow-card');
    const qr = card.querySelector('.qr-frame img');
    assert.equal(qr.getAttribute('width'), '679');
    assert.equal(qr.getAttribute('height'), '695');
    const style = app.window.getComputedStyle(qr);
    assert.equal(style.height, 'auto');
    assert.equal(style.width, '100%');
    assert.equal(style.display, 'block');
    assert.equal(style.objectFit, 'contain');
    assert.equal(app.window.getComputedStyle(card).overflowY, 'auto');
    assert.equal(app.window.getComputedStyle(card.querySelector('.wechat-close')).position, 'absolute');
    app.evaluate(card.querySelector('.wechat-close').getAttribute('onclick'));
    assert.equal(app.document.querySelector('#wechatModal').classList.contains('open'), false);
    app.window.openEmail();
    assert.equal(app.window.getComputedStyle(app.document.querySelector('.wechat-close')).position, 'absolute');
    app.key('Escape');
    app.dom.window.close();
  }
});

test('project and contact dialogs no longer load or display distortion waves', () => {
  const app = boot({effects:true});
  app.document.querySelector('.work').click();
  assert.equal(app.document.querySelector('#modal').classList.contains('open'), true);
  app.key('Escape');
  app.window.openWechat();
  app.window.openEmail();
  assert.equal(app.document.querySelector('.dialog-wave-layer,script[src$="waves.js"]'), null);
  assert.equal(app.window.PortfolioWaves, undefined);
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'assets/effects.js'), 'utf8'), /waves\.js|dialog-wave|portfolio:dialogopen/);
  assert.equal(fs.existsSync(path.join(root, 'assets/waves.js')), false);
  app.key('Escape');
  app.dom.window.close();
});
