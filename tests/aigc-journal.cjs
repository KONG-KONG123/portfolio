const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createCanvas,loadImage} = require('@napi-rs/canvas');

module.exports = (boot, root) => {
  test('Issue 02 has real chapter destinations, local plate assets and only one priority image', () => {
    for (const mobile of [false, true]) {
      const app = boot({page:'aigc',mobile});
      const {document:d} = app;
      assert.match(d.querySelector('.cj-cover-credit').textContent,/09 Concepts · 194 Images/);
      assert.equal(d.querySelectorAll('.cj-chapter').length,4);
      assert.equal(d.querySelectorAll('.cj-steps li').length,4);
      assert.equal(d.querySelectorAll('.cj-rows a').length,5);
      for (const a of d.querySelectorAll('.cj-rows a,.cj-lines a,.cj-end a')) assert.ok(d.querySelector(a.hash),a.hash);
      assert.equal(d.querySelector('.cj-next').getAttribute('href'),'motion.html');
      assert.equal(d.querySelectorAll('footer,#contact').length,1);
      assert.equal(d.querySelector('video, .tag-row, .work-grid'),null);
      const hero = d.querySelector('.cj-cover-art img');
      assert.equal(hero.getAttribute('fetchpriority'),'high');
      const preload = d.querySelector('link[as="image"]');
      assert.equal(preload.getAttribute('imagesrcset'),hero.srcset);
      assert.equal(preload.getAttribute('imagesizes'),hero.sizes);
      for (const img of d.querySelectorAll('#app img[src]')) {
        assert.ok(fs.existsSync(path.join(root,decodeURIComponent(img.getAttribute('src')))));
        for (const candidate of (img.getAttribute('srcset') || '').split(',').filter(Boolean)) {
          const [src,width] = candidate.trim().split(/\s+/);
          assert.match(width,/^\d+w$/); assert.ok(fs.existsSync(path.join(root,decodeURIComponent(src))),src);
        }
        if (img !== hero) assert.equal(img.getAttribute('loading'),'lazy');
      }
      for (const row of d.querySelectorAll('[data-preview]')) assert.ok(fs.existsSync(path.join(root,decodeURIComponent(row.dataset.preview))));
      d.querySelector('#copyWechat').click(); assert.ok(d.querySelector('.qr-frame img')); app.key('Escape');
      d.querySelector('#openEmail').click(); assert.ok(d.querySelector('.email-address')); app.key('Escape');
      app.dom.window.close();
    }
    const font = fs.readFileSync(path.join(root,'assets/fonts/playfair-display/playfair-display-latin-400-normal.1fe9ad5d8b2e.woff2'));
    assert.equal(font.subarray(0,4).toString(),'wOF2');
    assert.ok(require('rrweb-cssom').parse(fs.readFileSync(path.join(root,'assets/pages/aigc.css'),'utf8')).cssRules.length);
  });

  test('journal proofs match the entire native composition and larger slots can use the original', async () => {
    const app = boot({page:'aigc'}), d = app.document;
    const read = src => loadImage(path.join(root,decodeURIComponent(src)));
    const pairs = new Map();
    for (const img of d.querySelectorAll('.cj-plate img,.cj-film-image img,.cj-step-art img,.cj-note-byline img')) {
      const original = img.getAttribute('src');
      assert.doesNotMatch(original,/_thumbs|\/proofs\//);
      const candidates = img.getAttribute('srcset').split(',').map(candidate => candidate.trim().split(/\s+/));
      const small = candidates.find(([src]) => src.startsWith('assets/journal/proofs/'));
      assert.ok(candidates.some(([src,w])=>src===original && w===img.width+'w'));
      assert.ok(candidates.some(([src])=>src.startsWith('media/display/')));
      assert.equal(small[1],'768w'); assert.ok(img.sizes);
      pairs.set(small[0],original);
    }
    const source = (id,i) => app.evaluate('works.find(w=>w.id==='+id+').images['+i+']');
    const camera = [...d.querySelectorAll('.cj-layout-collage .cj-plate img')];
    assert.deepEqual(camera.map(img=>decodeURIComponent(img.getAttribute('src'))),[4,3,25].map(i=>decodeURIComponent(source(13,i))));
    const preview = d.querySelector('.cj-preview img');
    for (const row of d.querySelectorAll('.cj-row')) {
      const ref = app.evaluate('journalArt.contents['+JSON.stringify(row.hash.slice(1))+']');
      const original = source(...ref);
      pairs.set(row.dataset.preview,original);
      row.focus();
      assert.equal(preview.getAttribute('src'),row.dataset.preview);
      assert.equal(preview.width,Number(row.dataset.width)); assert.equal(preview.height,Number(row.dataset.height));
      const img = await read(original);
      assert.deepEqual([preview.width,preview.height],[img.width,img.height]);
    }
    // Compare the whole field at a common resolution; dimensions alone cannot detect a re-framed print.
    const sample = img => {
      const w = 64, h = Math.round(w*img.height/img.width), ctx = createCanvas(w,h).getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img,0,0,w,h);
      return ctx.getImageData(0,0,w,h).data;
    };
    for (const [file,src] of pairs) {
      const proof = await read(file), original = await read(src);
      assert.equal(proof.width,768,file);
      assert.equal(proof.height,Math.round(proof.width*original.height/original.width),file);
      const target = createCanvas(proof.width,proof.height), ctx = target.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(original,0,0,target.width,target.height);
      const a = sample(proof), b = sample(target);
      assert.equal(a.length,b.length);
      const error = a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length;
      assert.ok(error < 5,file+' full-frame difference: '+error);
    }
    const css = fs.readFileSync(path.join(root,'assets/pages/aigc.css'),'utf8');
    const rules = [...require('rrweb-cssom').parse(css).cssRules];
    const rule = selector => rules.find(r=>r.selectorText?.endsWith(selector)).style;
    assert.match(rule('.cj-preview').width,/192px/); assert.equal(rule('.cj-preview').height,undefined);
    assert.equal(rule('.cj-preview img').height,'auto');
    assert.equal(rule('.cj-film-image img')['object-fit'],'contain');
    app.dom.window.close();
  });

  test('seven editorial entries preserve every frame from all nine original project records', () => {
    const app = boot({page:'aigc'}), all = new Set();
    const source = new Map(Array.from(app.evaluate('works.filter(w=>w.category==="AIGC")'),w=>[w.id,w]));
    const group = {mouse:[12],camera:[13],vacuum:[15,16],washer:[17],chair:[18],mower:[19,20],collection:[11]};
    const buttons = [...app.document.querySelectorAll('[data-journal-project]')];
    assert.deepEqual(buttons.map(b=>b.dataset.journalProject),Object.keys(group));
    for (const b of buttons) {
      const ids = group[b.dataset.journalProject];
      const expected = ids.flatMap(id=>Array.from(source.get(id).images));
      b.focus(); b.click();
      const modal = app.document.querySelector('#modal.open');
      assert.doesNotMatch(modal.querySelector('h2').textContent,/^AIGC/);
      assert.deepEqual(Array.from(app.evaluate('currentGallery')),expected);
      assert.equal(modal.querySelectorAll('.gallery img').length,expected.length-1);
      for (const src of expected) all.add(src);
      app.key('Escape'); assert.equal(app.document.activeElement,b);
    }
    assert.equal(all.size,194);
    app.dom.window.close();
  });

  test('every contact-sheet frame opens at its own position and returns focus after keyboard navigation', async () => {
    const app = boot({page:'aigc', decodeImage:() => Promise.resolve()}), d = app.document;
    const frames = [...d.querySelectorAll('[data-journal-frame]')];
    const source = Array.from(app.evaluate('works.find(w=>w.id===11).images'));
    assert.equal(frames.length,8);
    for (const [i, button] of frames.entries()) {
      button.focus(); button.click();
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(d.querySelector('#lightbox.open img').getAttribute('src'),source[i]);
      assert.equal(d.querySelector('.lightbox-count').textContent,(i+1)+' / 8');
      app.key('ArrowRight');
      await new Promise(resolve => setImmediate(resolve));
      assert.equal(d.querySelector('#lightbox img').getAttribute('src'),source[(i+1)%8]);
      app.key('Escape'); assert.equal(d.activeElement,button);
    }
    app.dom.window.close();
  });

  test('contents preview and muted film are intent-only and release their resources on exit', () => {
    const app = boot({page:'aigc'}), d = app.document, win = app.window;
    win.HTMLMediaElement.prototype.play = () => Promise.resolve();
    const fire = (el,type) => el.dispatchEvent(new win.MouseEvent(type,{bubbles:true,clientX:220,clientY:100}));
    const row = d.querySelector('.cj-row'), preview = d.querySelector('.cj-preview'), next = d.querySelector('.cj-next');
    assert.equal(preview.querySelector('img').hasAttribute('src'),false);
    assert.equal(next.querySelector('video'),null);
    fire(row,'pointermove'); assert.equal(preview.hidden,false);
    assert.equal(preview.querySelector('img').getAttribute('src'),row.dataset.preview);
    row.focus(); app.key('Escape'); assert.equal(preview.hidden,true);
    fire(next,'pointerenter'); const v = next.querySelector('video'); assert.ok(v.muted && v.playsInline);
    assert.equal(v.getAttribute('src'),'assets/journal/motion-preview.mp4');
    fire(next,'pointerleave'); assert.ok(v._released); assert.equal(next.querySelector('video'),null);
    fire(next,'pointerenter'); app.visible(next,false); assert.equal(next.querySelector('video'),null);
    app.dom.window.close();
    for (const options of [{mobile:true},{reduced:true},{saveData:true}]) {
      const a = boot({page:'aigc',...options});
      if(options.saveData) Object.defineProperty(a.window.navigator,'connection',{value:{saveData:true}});
      const r = a.document.querySelector('.cj-row'), n = a.document.querySelector('.cj-next');
      r.focus(); r.dispatchEvent(new a.window.MouseEvent('pointermove',{bubbles:true}));
      n.focus(); n.dispatchEvent(new a.window.MouseEvent('pointerenter'));
      assert.equal(a.document.querySelector('.cj-preview img').hasAttribute('src'),false);
      assert.equal(n.querySelector('video'),null);
      a.dom.window.close();
    }
    assert.ok(fs.statSync(path.join(root,'assets/journal/motion-preview.mp4')).size < 400000);
  });
};
