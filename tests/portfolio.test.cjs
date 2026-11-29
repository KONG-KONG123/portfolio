const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {pathToFileURL} = require('node:url');
const vm = require('node:vm');
const {JSDOM} = require('jsdom');

const root = path.resolve(__dirname, '..');

function localAssetPath(ref) {
  const url = new URL(ref, 'https://portfolio.test/');
  assert.equal(url.origin, 'https://portfolio.test', ref);
  return decodeURIComponent(url.pathname.slice(1));
}

// DOM-only tests: no browser, network, video decoding, layout engine or WebGL.
function boot({mobile = false, reduced = false, effects = false, saveData = false, page = 'keyboards', protocol = 'https:', published = false, rejectScript = () => false, decodeImage} = {}) {
  const filename = page === 'home' ? 'index.html' : `${page}.html`;
  const markup = fs.readFileSync(path.join(root, published ? 'assets/entries/' + page + '.html' : filename), 'utf8');
  const pathname = published ? (page === 'home' ? '' : page) : filename;
  const dom = new JSDOM(markup, {runScripts:'outside-only', pretendToBeVisual:true, url:`${protocol}//portfolio.test/${pathname}`});
  const {window} = dom;
  const {document} = window;
  if (decodeImage) window.HTMLImageElement.prototype.decode = decodeImage;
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
  Object.defineProperty(window.HTMLMediaElement.prototype, 'paused', { get() { return !this._playing; } });
  window.HTMLMediaElement.prototype.play = function () { this._played = true; this._playing = true; return Promise.resolve(); };
  window.HTMLMediaElement.prototype.pause = function () { this._paused = true; this._playing = false; };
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
  document.getElementById('effectsStyles').media = 'all';
  if (effects) {
    const style = document.createElement('style');
    style.textContent = Array.from(document.querySelectorAll('link[rel="stylesheet"]'), link =>
      fs.readFileSync(path.join(root, localAssetPath(link.getAttribute('href'))), 'utf8')).join('\n');
    document.head.append(style);
    window.HTMLCanvasElement.prototype.getContext = () => null;
  }
  function execute(script) {
    const url = new URL(script.src, document.baseURI);
    assert.equal(url.origin, window.location.origin);
    const file = decodeURIComponent(url.pathname.slice(1));
    if (file === 'assets/effects.js' && !effects) return;
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, {filename:file});
  }
  // Supply local responses for classic scripts inserted by the gallery loader.
  const append = document.head.append.bind(document.head);
  document.head.append = (...nodes) => {
    append(...nodes);
    for (const node of nodes) if (node.tagName === 'SCRIPT' && node.src) {
      if (rejectScript(new URL(node.src))) node.dispatchEvent(new window.Event('error'));
      else {
        execute(node);
        node.dispatchEvent(new window.Event('load'));
      }
    }
  };
  for (const script of document.querySelectorAll('script[src]')) {
    if (rejectScript(new URL(script.src))) {
      vm.runInContext('(function(){' + script.getAttribute('onerror') + '})', context).call(script);
    } else execute(script);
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

test('a gallery retries a missing dependency and can resume in order after a persistent failure', () => {
  const attempts = [];
  const app = boot({page:'motion', rejectScript(url) {
    if (!url.pathname.endsWith('/portfolio-data.js')) return false;
    attempts.push(url.searchParams.get('retry'));
    return attempts.length <= 2;
  }});
  const notice = app.document.getElementById('galleryRetry');
  assert.deepEqual(attempts, [null,'1']);
  assert.equal(notice.hidden, false);
  assert.ok(app.document.querySelector('.sr-opening [data-opening-art]'));
  assert.equal(app.document.querySelector('.sr-entry'), null);
  notice.querySelector('button').click();
  assert.deepEqual(attempts, [null,'1','2']);
  assert.ok(notice.hidden);
  assert.equal(app.document.querySelectorAll('.sr-entry').length,11);
  assert.equal(app.document.querySelectorAll('script[src*="media-info.js"]').length, 1);
  assert.equal(app.document.querySelectorAll('script[src*="portfolio.js"]').length, 1);
  app.dom.window.close();
});

test('deferred gallery scripts can recover independently without rerunning successful files', () => {
  const attempted = new Map();
  const app = boot({page:'aigc', rejectScript(url) {
    const file = url.pathname.split('/').pop();
    const attempts = attempted.get(file) || [];
    attempted.set(file, attempts);
    const retry = url.searchParams.get('retry');
    attempts.push(retry);
    return (file === 'aigc.js' && !retry) || (file === 'portfolio-data.js' && retry !== '2');
  }});
  const scripts = [...app.document.querySelectorAll('script[data-gallery-script]')];
  assert.ok(scripts.length && scripts.every(script => script.defer && !script.hasAttribute('fetchpriority')));
  assert.equal(app.document.querySelector('[data-journal-project]'), null);
  const notice = app.document.getElementById('galleryRetry');
  assert.equal(notice.hidden, false);
  notice.querySelector('button').click();
  assert.equal(app.document.querySelectorAll('[data-journal-project]').length, 7);
  assert.deepEqual(attempted.get('portfolio-data.js'), [null, '1', '2']);
  assert.deepEqual(attempted.get('aigc.js'), [null, '1']);
  assert.deepEqual(attempted.get('portfolio.js'), [null]);
  assert.ok(notice.hidden);
  app.dom.window.close();
});

test('preloaded poster fonts share the exact content-versioned URLs used by the CSS', () => {
  const markup = JSDOM.fragment(fs.readFileSync(path.join(root, 'index.html'), 'utf8'));
  const cssURL = new URL(markup.querySelector('link[href*="home.css"]').getAttribute('href'), 'https://portfolio.test/');
  const css = fs.readFileSync(path.join(root, localAssetPath(cssURL.href)), 'utf8');
  const faces = [...css.matchAll(/url\("([^"]+\.woff2)"\)/g)].map(match => new URL(match[1], cssURL).pathname);
  const preloads = [...markup.querySelectorAll('link[rel="preload"][as="font"][crossorigin]')]
    .map(link => new URL(link.getAttribute('href'), cssURL.origin).pathname);
  assert.equal(faces.length, 2);
  assert.deepEqual(preloads.sort(), faces.sort());
  for (const face of faces) {
    const hash = createHash('sha256').update(fs.readFileSync(path.join(root, localAssetPath(face)))).digest('hex');
    assert.ok(face.endsWith('.' + hash.slice(0, 12) + '.woff2'));
  }
});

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
  function checkImageFiles(image) {
    const candidates = (image.getAttribute('srcset') || '').split(',').map(entry => entry.trim().split(/\s+/)[0]);
    for (const src of [image.getAttribute('src'), ...candidates].filter(Boolean)) {
      assert.ok(fs.existsSync(path.join(root, localAssetPath(src))), src);
    }
  }
  for (const page of ['keyboards', 'aigc']) {
  const app = boot({page});
  for (const opener of app.document.querySelectorAll('.work,[data-journal-project]')) {
    opener.click();
    for (const image of app.document.querySelectorAll('.gallery img')) {
      assert.ok(Number(image.getAttribute('width')) > 0);
      assert.ok(Number(image.getAttribute('height')) > 0);
      checkImageFiles(image);
    }
    app.window.closeModal();
  }
  for (const [src, info] of Object.entries(app.window.PORTFOLIO_MEDIA)) {
    assert.ok(fs.existsSync(path.join(root, src)), src);
    if (info.poster) assert.ok(fs.existsSync(path.join(root, info.poster)), info.poster);
  }
  for (const image of app.document.querySelectorAll('img[src*="_thumbs/"],img[srcset],source[srcset]')) {
    checkImageFiles(image);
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

test('a lightbox never paints a late decode after a turn, close or reopen', async () => {
  const pending = [];
  const app = boot({page:'aigc', decodeImage() {
    return new Promise((resolve, reject) => pending.push({image:this, resolve, reject}));
  }});
  const d = app.document, box = d.getElementById('lightbox');
  const buttons = [...d.querySelectorAll('[data-journal-frame]')];
  const previews = buttons.map(button => {
    const img = button.querySelector('img');
    const selected = new URL(img.srcset.split(',')[1].trim().split(' ')[0], d.baseURI).href;
    Object.defineProperty(img, 'currentSrc', {value:selected});
    return selected;
  });
  const flush = () => new Promise(resolve => setImmediate(resolve));
  const image = () => box.querySelector('.lightbox-image img');
  buttons[0].focus(); buttons[0].click();
  assert.equal(image().src, previews[0]);
  pending[0].resolve(); await flush();
  const first = image();
  app.key('ArrowRight');
  assert.equal(first.isConnected, false);
  assert.equal(image().src, previews[1]);
  assert.equal(box.querySelector('.lightbox-count').textContent, '2 / 8');
  pending[1].resolve(); pending[2].resolve(); pending[3].reject(); await flush();
  assert.equal(image().src, previews[1]);
  assert.ok(box.querySelector('[role="status"]').hidden);
  app.key('ArrowRight');
  app.key('Escape');
  assert.equal(d.activeElement, buttons[0]);
  buttons[3].click();
  pending[4].resolve(); pending[5].resolve(); await flush();
  assert.equal(image().src, previews[3]);
  pending[7].resolve(); pending[6].resolve(); await flush();
  assert.equal(image(), pending[7].image);
  app.key('ArrowRight');
  pending[8].reject(); pending[9].reject(); await flush();
  assert.equal(image(), null);
  assert.equal(box.querySelector('[role="status"]').textContent, '图片暂时无法加载');
  app.dom.window.close();
});

test('the open lightbox warms only its two neighbours at idle and honours data saver', async () => {
  for (const saveData of [false, true]) {
    const requests = [];
    const app = boot({page:'aigc', saveData, decodeImage() {
      requests.push(this.getAttribute('src'));
      return Promise.resolve();
    }});
    let idle;
    app.window.requestIdleCallback = callback => { idle = callback; return 1; };
    app.window.cancelIdleCallback = () => { idle = null; };
    const originals = app.evaluate('works.find(work => work.id === 11).images');
    app.document.querySelector('[data-journal-frame]').click();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(requests.length, 2);
    if (saveData) assert.equal(idle, undefined);
    else {
      idle();
      assert.deepEqual(requests.slice(2), [originals[1], originals.at(-1)]);
      await new Promise(resolve => setImmediate(resolve));
      app.key('ArrowRight');
      assert.equal(app.document.querySelector('#lightbox .lightbox-image img').getAttribute('src'), originals[1]);
      assert.equal(requests.length, 4);
      await new Promise(resolve => setImmediate(resolve));
      const stale = idle;
      app.key('Escape');
      stale();
      assert.equal(requests.length, 4);
    }
    app.dom.window.close();
  }
});

test('the brand poster has a responsive cover and native navigation with reduced motion', () => {
  const app = boot({page:'home', reduced:true, mobile:true});
  const poster = app.document.querySelector('#overture');
  assert.match(poster.querySelector('h1').textContent, /KONGKONG.*Visual Craft & Presence/);
  assert.equal(poster.querySelector('[data-opening-art]').getAttribute('fetchpriority'), 'high');
  for (const ref of [poster.querySelector('picture img').getAttribute('src'), poster.querySelector('picture source').srcset]) {
    assert.ok(fs.existsSync(path.join(root, localAssetPath(ref))), ref);
  }
  assert.deepEqual([...poster.querySelectorAll('nav a')].map(a => a.getAttribute('href')), ['keyboards.html','aigc.html','motion.html']);
  assert.ok(app.document.querySelector(poster.querySelector('.prism-scroll').hash));
  assert.equal(poster.querySelector('video'), null);
  assert.equal(app.document.querySelector('#contact .closing-btn[href^="mailto:"]').href, 'mailto:3501903303@qq.com');
  assert.equal(app.frames.size, 0);
  app.dom.window.close();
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

test('the gallery below the poster plays only the visible selected film', () => {
  const app = boot({page:'home'});
  const {document} = app;
  const slides = document.querySelectorAll('.hm-slide');
  const first = slides[0].querySelector('video'), third = slides[2].querySelector('video');
  assert.equal(document.querySelector('video[src]'), null);
  app.visible(first, true);
  app.visible(third, true);
  assert.equal(first.getAttribute('src'), 'media/motion/screening/home-mouse.mp4');
  assert.equal(third.getAttribute('src'), null);
  assert.equal(first.paused, false);
  assert.equal(third.paused, true);
  first.currentTime = 1.25;
  document.querySelector('.hm-card[data-preview="2"]').focus();
  assert.equal(third.getAttribute('src'), 'media/motion/screening/home-mower.mp4');
  assert.equal(first.paused, true);
  assert.equal(first.hasAttribute('src'), false);
  assert.equal(first._released, true);
  assert.equal(third.paused, false);
  assert.equal(document.querySelector('.hm-slide.active'), slides[2]);
  app.visible(third, false);
  assert.equal(third.paused, true);
  // A native load() reset has discarded the element's old playback position.
  first.currentTime = 0;
  document.querySelector('.hm-card[data-preview="0"]').focus();
  assert.equal(first.currentTime, 1.25);
  assert.equal(first.paused, false);
  app.dom.window.close();
});

test('the three gallery views switch with their corresponding previews and shot labels', () => {
  const app = boot({page:'home'});
  const {document} = app;
  for (const button of document.querySelectorAll('[data-hero-btn]')) {
    button.click();
    assert.equal(document.querySelector('.hero-mode.active').id, button.getAttribute('aria-controls'));
    assert.equal(document.querySelectorAll('[data-hero-btn][aria-pressed="true"]').length, 1);
  }
  for (const shot of document.querySelectorAll('[data-shot]')) {
    shot.click();
    assert.equal(document.querySelector('.hs-reel.active').dataset.reel, shot.dataset.shot);
    assert.equal(document.querySelector('#scopeLabel').textContent, shot.dataset.shotTitle);
  }
  document.querySelector('[data-hero-btn="1"]').click();
  for (const card of document.querySelectorAll('.hm-card')) {
    card.focus();
    assert.equal(document.querySelector('.hm-slide.active').dataset.slide, card.dataset.preview);
  }
  app.dom.window.close();
});

test('the full films opened by Motion and the home director reel have their index before media data', () => {
  const motion = boot({page:'motion', mobile:true});
  const home = JSDOM.fragment(fs.readFileSync(path.join(root, 'index.html'), 'utf8'));
  const films = [home.querySelector('#heroScope [data-reel="1"] video').dataset.src];
  for (const id of [21, 24]) {
    motion.document.querySelector(`[data-film="${id}"]`).click();
    films.push(motion.document.querySelector('.sr-screen video').getAttribute('src'));
    motion.key('Escape');
  }
  motion.window.close();
  for (const film of films) {
    const bytes = fs.readFileSync(path.join(root, localAssetPath(film)));
    const types = [];
    for (let offset = 0; offset < bytes.length;) {
      const type = bytes.toString('ascii', offset + 4, offset + 8);
      types.push(type);
      let size = bytes.readUInt32BE(offset);
      if (size === 1) size = Number(bytes.readBigUInt64BE(offset + 8));
      if (size === 0) size = bytes.length - offset;
      assert.ok(size >= 8 && size <= bytes.length - offset, film);
      offset += size;
    }
    assert.ok(types.includes('moov') && types.indexOf('moov') < types.indexOf('mdat'), film);
  }
});

test('the static homepage ships its showreel, local artwork and collection links over file URLs', () => {
  const app = boot({page:'home', protocol:'file:'});
  const {document} = app;
  assert.equal(document.querySelectorAll('h1').length, 1);
  assert.match(document.title, /KONGKONG STUDIO/);
  assert.equal(document.querySelectorAll('.work-card').length, 10);
  assert.deepEqual(Array.from(document.querySelectorAll('.chapter-cta'), a => a.getAttribute('href')),
    ['keyboards.html', 'aigc.html', 'motion.html', 'nothing.html']);
  for (const element of document.querySelectorAll('img,video,script[src],link[href],a[href]')) {
    for (const attr of ['src', 'data-src', 'poster', 'href']) {
      const value = element.getAttribute(attr);
      if (!value) continue;
      const url = new URL(value, document.baseURI);
      if (url.hash && value.startsWith('#')) assert.ok(document.getElementById(url.hash.slice(1)), value);
      else if (url.protocol === 'file:') assert.ok(fs.existsSync(path.join(root, localAssetPath(value))), value);
      else assert.ok(element.matches('#contact .closing-btn, #eyeContacts a[data-eye-contact]'), value);
    }
  }
  for (const video of document.querySelectorAll('video')) {
    assert.ok(video.hasAttribute('poster') && !video.autoplay);
  }
  const styles = require('rrweb-cssom');
  for (const file of ['assets/site.css','assets/pages/home.css']) {
    assert.ok(styles.parse(fs.readFileSync(path.join(root, file), 'utf8')).cssRules.length > 0);
  }
  app.dom.window.close();
});

test('retired media rules do not shadow current files or the not-found response', () => {
  const rules = fs.readFileSync(path.join(root, '_redirects'), 'utf8').split(/\r?\n/)
    .filter(line => line.includes(' /_retired-media '));
  assert.ok(rules.every(line => line.endsWith(' /_retired-media 302')));
  const sources = new Set(rules.map(line => line.split(' ')[0]));
  assert.equal(sources.size, rules.length);
  assert.ok(sources.has('/' + encodeURI('作品集文件/ai视频/除草机动画.mp4')));
  for (const source of sources) {
    assert.match(source, /^\/[^\s*:#?]+\.(?:webp|mp4)$/);
    assert.ok(!fs.existsSync(path.join(root, localAssetPath(source))), source);
  }
  assert.ok(!fs.existsSync(path.join(root, '_retired-media')));
  assert.ok(fs.existsSync(path.join(root, '404.html')));
});

test('published HTML and rendered galleries use canonical routes, preserving fragments and the iframe version', () => {
  const next = {keyboards:'/aigc', aigc:'/motion', motion:'/nothing'};
  for (const page of ['home', 'keyboards', 'aigc', 'motion', 'nothing']) {
    const app = boot({page, published:true});
    try {
      const d = app.document;
      for (const element of d.querySelectorAll('a[href],iframe[src]')) {
        const url = new URL(element.href || element.src, d.baseURI);
        if (url.origin === app.window.location.origin) assert.doesNotMatch(url.pathname, /\.html$/, url.href);
      }
      const nav = Array.from(d.querySelectorAll('header nav a'), a => a.getAttribute('href')).filter(href => !href.startsWith('#'));
      assert.deepEqual(nav, [...(page === 'home' ? [] : ['/']), '/keyboards', '/aigc', '/motion', '/nothing']);
      if (next[page]) assert.equal(d.querySelector('.kb-next,.cj-next,.sr-next').getAttribute('href'), next[page]);
      if (page === 'nothing') assert.match(d.querySelector('iframe').getAttribute('src'), /^\/media\/nothing\/NOTHING-Phone-2-Pro\?v=[\da-f]+$/);
      if (page === 'home') {
        assert.equal(d.querySelector('.work-card[href^="/motion"]').getAttribute('href'), '/motion#film-30');
        assert.equal(d.querySelector('.study-still').getAttribute('href'), '/nothing#s08');
        assert.match(d.querySelector('a[href*="zcool.com.cn/work/"]').href, /\.html$/);
        for (const link of d.querySelectorAll('[data-prism-link]')) assert.equal(link.pathname, '/' + link.dataset.prismLink);
      }
    } finally { app.window.close(); }
  }
});

test('homepage totals and selected works match the archives and their actual destinations', () => {
  const home = boot({page:'home'});
  const pages = {keyboards:boot({page:'keyboards'}), aigc:boot({page:'aigc'}), motion:boot({page:'motion'})};
  assert.equal(home.evaluate('typeof works'),'undefined');
  const works = pages.keyboards.evaluate('works');
  const stills = entries => new Set(entries.flatMap(work => Array.from(work.images, decodeURIComponent)).filter(src => !src.endsWith('.mp4')));
  const stats = home.document.querySelectorAll('.stat-item b');
  assert.equal(stats[2].textContent, works.length + ' 项');
  assert.equal(stats[3].textContent, stills(works).size + ' 张');
  const facts = Array.from(home.document.querySelectorAll('.chapter-top'), el => el.lastElementChild.textContent);
  const study = JSDOM.fragment(fs.readFileSync(path.join(root,'media/nothing/NOTHING-Phone-2-Pro.html'),'utf8'));
  const chapters = Array.from(study.querySelectorAll('section[id]')).filter(s => /^s\d{2}$/.test(s.id));
  const homeChapters = Array.from(home.document.querySelectorAll('.chapter'));
  assert.equal(homeChapters.length, 4);
  for (const [i, chapter] of homeChapters.entries()) {
    assert.ok(chapter.querySelector('.chapter-top').textContent.includes('CHAPTER 0' + (i+1) + ' / 04'));
  }
  assert.equal(homeChapters[3].id,'chapter-nothing');
  assert.equal(facts[3],'01 CASE STUDY · ' + chapters.length + ' CHAPTERS');
  const stillsRow = Array.from(home.document.querySelectorAll('.study-still'));
  assert.deepEqual(stillsRow, Array.from(home.document.querySelectorAll('.bento > a')).slice(-3));
  assert.deepEqual(stillsRow.map(card => card.hash), ['#s08','#s13','#s21']);
  const kb = pages.keyboards.document, journal = pages.aigc.document, motion = pages.motion.document;
  const [projects,renders] = Array.from(kb.querySelectorAll('.kb-facts dd'), e => e.textContent);
  assert.equal(facts[0], projects + ' PROJECTS · ' + renders + ' RENDERS');
  assert.equal(facts[1], journal.querySelector('.cj-cover-credit strong').textContent.toUpperCase());
  assert.equal(facts[2], motion.querySelectorAll('.sr-feature-image,.sr-entry').length + ' FILMS · ' +
    motion.querySelectorAll('[data-frame]').length + ' NEW 75 STORYBOARD FRAMES');
  assert.deepEqual(Array.from(journal.querySelectorAll('.cj-lines a'), a => a.hash),
    Array.from(journal.querySelectorAll('.cj-chapter'), section => '#' + section.id));
  for (const card of home.document.querySelectorAll('.work-card')) {
    const url = new URL(card.href);
    if (url.pathname === '/nothing.html') {
      const section = study.getElementById(url.hash.slice(1));
      const image = card.querySelector('img');
      assert.equal(card.querySelector('.work-badge').textContent, 'NOTHING');
      assert.match(card.querySelector('.work-meta small').textContent, new RegExp('第 ' + section.id.slice(1) + ' 章'));
      const sources = image.srcset.split(',').map(candidate => candidate.trim().split(' ')[0]);
      assert.ok(sources.includes(image.getAttribute('src')));
      assert.ok(Array.from(section.querySelectorAll('img'), img => 'media/nothing/' + img.getAttribute('src')).some(src => sources.includes(src)));
      for (const src of sources) assert.ok(fs.existsSync(path.join(root,src)),src);
      continue;
    }
    const page = pages[url.pathname.slice(1,-5)];
    const target = page.document.getElementById(url.hash.slice(1));
    assert.ok(target,card.href);
    const title = card.querySelector('.work-meta b').textContent, meta = card.querySelector('.work-meta small').textContent;
    const src = decodeURIComponent(card.querySelector('img,video').getAttribute('src'));
    if (page === pages.keyboards) {
      const work = works.find(w => w.id === Number(target.dataset.id));
      assert.equal(title, work.title);
      assert.ok(stills([work]).has(src), src);
      assert.equal(meta, work.year + ' · ' + stills([work]).size + ' 张渲染图');
    } else if (page === pages.aigc) {
      const spread = target.closest('.cj-story-copy');
      assert.equal(title, spread.querySelector('.cj-story-zh').textContent);
      const ids = {vacuum:[15,16],washer:[17]}[spread.querySelector('[data-journal-project]').dataset.journalProject];
      const entries = works.filter(w => ids.includes(w.id));
      assert.ok(stills(entries).has(src));
      assert.ok(meta.startsWith(entries[0].year) && meta.endsWith(stills(entries).size + ' 张图像'));
      assert.match(spread.querySelector('[data-journal-project]').textContent,new RegExp(stills(entries).size + ' Images'));
    } else {
      const work = works.find(w => w.id === Number(target.dataset.film));
      assert.equal(title,work.title);
      const clip = card.querySelector('video');
      assert.equal(clip.dataset.src,'media/motion/screening/home-tourbox.mp4');
      assert.equal(clip.poster,target.querySelector('.sr-poster').src);
      assert.equal(work.cover,'media/motion/tourbox-product-film.mp4');
      assert.ok(meta.includes(target.querySelector('.sr-entry-foot').textContent.split('/')[0].trim()));
    }
  }
  const caseLink = home.document.querySelector('#nothing .case-feature');
  assert.equal(caseLink.getAttribute('href'),motion.querySelector('.sr-next').getAttribute('href'));
  assert.ok(caseLink.textContent.includes(chapters.length + ' 个章节'));
  assert.equal(home.document.querySelector('.brand-mark path').getAttribute('d'), kb.querySelector('#defaultLogo path').getAttribute('d'));
  for (const app of [home,...Object.values(pages)]) app.dom.window.close();
});

test('NOTHING opens the requested chapter inside the project frame on load and fragment navigation', () => {
  const app = boot({page:'nothing'});
  const frame = app.document.querySelector('.nothing-project iframe');
  const content = JSDOM.fragment('<section id="s08"></section><section id="s21"></section>');
  const visits = [];
  for (const section of content.children) section.scrollIntoView = () => visits.push(section.id);
  Object.defineProperty(frame, 'contentDocument', {value:content});
  app.window.history.replaceState(null, '', '#s08');
  frame.dispatchEvent(new app.window.Event('load'));
  for (const hash of ['#s21', '#missing', '#s99']) {
    app.window.history.replaceState(null, '', hash);
    app.window.dispatchEvent(new app.window.HashChangeEvent('hashchange'));
  }
  assert.deepEqual(visits, ['s08','s21']);
  app.dom.window.close();
});

test('home and NOTHING expose the same floating contacts, QR code and copyable WeChat ID', async () => {
  for (const page of ['home','nothing']) {
    const app = boot({page,effects:true});
    const {document,window} = app, eye = document.querySelector('#eyeTracker'), menu = document.querySelector('#eyeContacts');
    assert.equal(eye.hidden,false);
    assert.equal(menu.querySelectorAll('[data-eye-contact]').length,5);
    for (const link of menu.querySelectorAll('a')) assert.equal(link.href, app.evaluate('profile')[link.dataset.eyeContact]);
    eye.focus(); app.key('Enter');
    menu.querySelector('[data-eye-contact="wechat"]').click();
    const dialog = document.querySelector('#wechatModal.open');
    assert.equal(eye.parentElement,dialog);
    assert.equal(dialog.querySelector('.studio-contact-qr').getAttribute('src'),'作品集文件/wechat-qr.webp');
    let copied;
    Object.defineProperty(window.navigator,'clipboard',{value:{writeText:async value => {copied=value;}}});
    dialog.querySelector('[data-copy]').click();
    await Promise.resolve();
    assert.equal(copied,app.evaluate('profile.wechat'));
    app.key('Escape');
    assert.equal(eye.parentElement,document.body);
    if (page === 'home') {
      const entry = document.querySelector('#homeWechat');
      assert.equal(entry,document.querySelector('.closing-actions').firstElementChild);
      assert.equal(entry.getAttribute('href'),'作品集文件/wechat-qr.webp');
      entry.focus(); entry.click();
      document.querySelector('#wechatModal [data-close]').click();
      assert.equal(document.activeElement,entry);
    }
    eye.focus(); app.key('Enter'); menu.querySelector('[data-eye-contact="email"]').click();
    assert.equal(document.querySelector('#wechatModal [data-mail]').href,'mailto:' + app.evaluate('profile.email'));
    app.key('Escape'); app.dom.window.close();
  }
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
  assert.equal(app.document.querySelector('#pageLoader .loader-content span').textContent, 'Loading');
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
  const app = boot({page:'keyboards', decodeImage:() => Promise.resolve()});
  const {document} = app;
  const covers = [...document.querySelectorAll('.kb-project img')].map(img => decodeURIComponent(img.getAttribute('src')));
  const hero = document.querySelector('.kb-opening picture');
  const coverImages = [hero.querySelector('source'),hero.querySelector('img')];
  const preloads = [...document.querySelectorAll('link[as="image"]')];
  assert.equal(preloads.length,2);
  assert.deepEqual(preloads.map(p=>p.getAttribute('imagesrcset')),coverImages.map(i=>i.srcset));
  assert.equal(preloads[0].media,coverImages[0].media);
  assert.equal(preloads[1].media,'not all and '+coverImages[0].media);
  const files = coverImages.flatMap(i=>i.srcset.split(',').map(candidate=>candidate.trim().split(/\s+/)[0]));
  for (const src of [hero.querySelector('img').getAttribute('src'),...files]) {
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
    await new Promise(resolve => setImmediate(resolve));
    const original = document.querySelector('#lightbox img').getAttribute('src');
    assert.equal(src, original);
    assert.equal(button.querySelector('img').getAttribute('loading'), 'lazy');
    const image = await require('@napi-rs/canvas').loadImage(path.join(root,src));
    assert.equal(Math.max(image.width, image.height), 1920);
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

test('keyboard collection preserves original media and merges selected KICK and Air 75 HE images in a curated order', async () => {
  const app = boot({decodeImage:() => Promise.resolve()});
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
  await new Promise(resolve => setImmediate(resolve));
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

test('each entry links the other portfolio pages and marks its own link as current', () => {
  const entries = [
    ['Home', 'index.html'], ['Keyboards', 'keyboards.html'], ['AIGC', 'aigc.html'],
    ['Motion', 'motion.html'], ['NOTHING', 'nothing.html']
  ];
  for (const [label, file] of entries) {
    const document = JSDOM.fragment(fs.readFileSync(path.join(root, file), 'utf8'));
    if (file === 'index.html') {
      assert.equal(document.querySelector('.brand[aria-current="page"]').getAttribute('href'), '#top');
      const destinations = Array.from(document.querySelectorAll('.site-nav a'), a => a.getAttribute('href'));
      assert.deepEqual(destinations, ['#top', ...entries.slice(1).map(([, name]) => name), '#selected', '#contact']);
      continue;
    }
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
  assert.equal(document.querySelectorAll('link[rel="stylesheet"]:not([media="print"])').length, 0);
  assert.equal(getComputedStyle(layout).position, 'fixed');
  assert.equal(getComputedStyle(layout).inset, '0');
  assert.equal(getComputedStyle(layout).display, 'grid');
  assert.equal(getComputedStyle(layout.querySelector('.site-header')).position, 'static');
  assert.equal(getComputedStyle(frame).width, '100%');
  assert.equal(getComputedStyle(frame).height, '100%');
  dom.window.close();
});

test('the portfolio galleries initialize with isolated content', () => {
  const pages = [['keyboards', 'keyboards.html', '键盘', 6], ['aigc', 'aigc.html', 'AIGC', 7], ['motion', 'motion.html', '动画', 12]];
  for (const mobile of [false, true]) for (const [page, file, label, count] of pages) {
    const app = boot({page, mobile});
    assert.match(app.document.title, new RegExp(label));
    assert.equal(app.document.querySelectorAll('.work,[data-journal-project],.sr-feature-image,.sr-entry').length, count);
    assert.equal(app.document.querySelectorAll('.portfolio-section,.kb-page,.cj-cover,.sr-page').length, 1);
    assert.equal(app.document.querySelectorAll('h1').length, 1);
    assert.equal(app.document.querySelectorAll('.site-header').length, 1);
    assert.equal(app.document.querySelector('.site-logo').getAttribute('href'), 'index.html');
    const sheets = [...app.document.querySelectorAll('link[rel="stylesheet"]')];
    assert.ok(sheets.some(link => localAssetPath(link.getAttribute('href')) === `assets/pages/${page}.css`));
    for (const resource of app.document.querySelectorAll('script[src],link[rel="stylesheet"]')) {
      const src = resource.getAttribute('src') || resource.getAttribute('href');
      assert.ok(fs.existsSync(path.join(root, localAssetPath(src))), `${file} is missing ${src}`);
    }
    assert.equal(app.document.querySelector('.overture,.dome-gallery,.home-hero,.lanyard-wrapper,#pixelBlastBg'), null);
    assert.equal(app.document.querySelector('script[src="assets/folder-images.js"]'), null);
    assert.equal(app.idle.length, 0);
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
    const firstSection = page === 'home' ? '.nav-links a' : '.nav a';
    assert.equal(app.document.querySelector(firstSection).href,
      page === 'home' ? 'file://portfolio.test/keyboards.html' : 'file://portfolio.test/index.html');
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
