const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

module.exports = (boot, root) => {
  const order=[37,21,30,34,24,28,31,32,29,33,35,36];
  const exists=src=>fs.existsSync(path.join(root,decodeURIComponent(src)));
  const local=options=>boot({page:'motion',...options});

  test('Motion is poster-first: twelve original films in one spotlight and three programmes',()=>{
    for(const mobile of [false,true]){
      const app=local({mobile}),d=app.document;
      assert.equal(d.querySelector('h1').textContent,'Motion');
      assert.ok(d.querySelector('#pageLoader[hidden]'));
      assert.equal(d.querySelector('.work-grid, .stat, .tag-row, #glow, video'),null);
      assert.equal(d.querySelectorAll('footer').length,1);
      assert.deepEqual([...d.querySelectorAll('.sr-feature-image,.sr-entry')].map(n=>+n.dataset.film),order);
      assert.deepEqual([...d.querySelectorAll('.sr-program')].map(n=>n.querySelectorAll('.sr-entry').length),[3,4,4]);
      const resources=[...d.querySelectorAll('link[rel="stylesheet"],script[src]')].map(n=>new URL(n.href||n.src));
      for(const path of ['pages/motion.css','pages/motion.js','pages/motion-media.js','pages/motion-player.js','portfolio.js']){
        assert.ok(resources.find(url=>url.pathname==='/assets/'+path)?.searchParams.get('v'),path);
      }
      const opening=d.querySelector('.sr-opening .sr-poster');
      assert.equal(d.querySelector('link[as="image"]').getAttribute('href'), opening.getAttribute('src'));
      assert.equal(d.querySelector('link[as="image"]').getAttribute('imagesrcset'),opening.srcset);
      assert.notEqual(opening.src,d.querySelector('.sr-feature .sr-poster').src);
      assert.equal(d.querySelector('.sr-feature .sr-poster').getAttribute('src'),'assets/covers/mower-ai-tvc.webp');
      assert.equal(d.querySelector('[data-film="24"] .sr-poster').getAttribute('src'),'media/motion/screening/laptop-ai.webp');
      for(const img of d.querySelectorAll('#app img')) assert.ok(exists(img.getAttribute('src')),img.src);
      for(const el of d.querySelectorAll('.sr-entry img.sr-poster')) assert.equal(el.getAttribute('loading'),'lazy');
      for(const id of order){
        const clip=path.join(root,'media/motion/screening',`film-${id}.mp4`);
        assert.ok(fs.statSync(clip).size < 1_000_000);
        assert.ok(app.window.MotionMedia.durations[id]>5);
      }
      assert.equal(app.window.MotionMedia.reelDuration,24);
      assert.equal(d.querySelector('.sr-next').getAttribute('href'),'nothing.html');
      d.querySelector('#copyWechat').click();assert.ok(d.querySelector('.wechat-id'));app.key('Escape');
      d.querySelector('#openEmail').click();assert.ok(d.querySelector('.email-address'));app.key('Escape');
      app.dom.window.close();
    }
  });

  test('Lifestyle shows four uncropped films without a carousel and wraps to two columns on narrow screens',()=>{
    const app=local(),d=app.document,grid=d.querySelector('.sr-lifestyle'),section=grid.closest('section');
    const films=[...grid.querySelectorAll('.sr-entry')];
    assert.deepEqual(films.map(item=>+item.dataset.film),[29,33,35,36]);
    assert.equal(section.querySelector('[data-step],[data-rail]'),null);
    const style=d.createElement('style');style.textContent=fs.readFileSync(path.join(root,'assets/pages/motion.css'),'utf8');d.head.append(style);
    const css=el=>app.window.getComputedStyle(el), surface=films[0].querySelector('.sr-surface');
    assert.equal(css(grid).display,'grid');
    assert.equal(css(grid).gridTemplateColumns.replace(/\s/g,''),'repeat(4,minmax(0,1fr))');
    const narrow=[...style.sheet.cssRules].find(r=>r.conditionText?.replace(/\s/g,'')==='(max-width:900px)');
    const rule=[...narrow.cssRules].find(r=>grid.matches(r.selectorText));
    assert.equal(rule.style.getPropertyValue('grid-template-columns').replace(/\s/g,''),'repeat(2,minmax(0,1fr))');
    assert.equal(css(surface).aspectRatio.replace(/\s/g,''),'16/9');
    for(const image of grid.querySelectorAll('.sr-poster'))assert.equal(css(image).objectFit,'contain');
    app.visible(surface,true);films[0].dispatchEvent(new app.window.Event('pointerenter'));
    assert.equal(css(surface.querySelector('video')).objectFit,'contain');
    assert.equal(d.querySelectorAll('.sr-board [data-step]').length,2);
    assert.equal(css(d.querySelector('.sr-filmstrip')).getPropertyValue('scrollbar-width'),'none');
    app.dom.window.close();
  });

  test('one muted preview at a time: intersection, intent, exit, user pause and reduced motion',()=>{
    const app=local(),d=app.document;
    app.window.matchMedia('(hover: hover) and (pointer: fine)').matches=true;
    const cover=d.querySelector('.sr-opening .sr-surface'), tile=d.querySelector('.sr-entry');
    const slot=tile.querySelector('.sr-surface');
    app.visible(cover,true);
    const reel=cover.querySelector('video');assert.ok(reel.muted && reel.loop && reel.playsInline);
    assert.equal(reel.querySelectorAll('source').length,2);
    app.visible(slot,true);
    tile.dispatchEvent(new app.window.Event('pointerenter'));
    const clip=slot.querySelector('video');assert.ok(clip.muted&&!clip.loop);
    assert.equal(clip.getAttribute('src'),'media/motion/screening/film-21.mp4');
    assert.ok(reel._paused&&reel._released);assert.equal(d.querySelectorAll('video').length,1);
    clip.dispatchEvent(new app.window.Event('ended'));assert.equal(slot.querySelector('video'),null);
    app.visible(cover,false);assert.equal(d.querySelector('video'),null);
    app.visible(cover,true);d.querySelector('[data-ambient]').click();assert.equal(d.querySelector('video'),null);
    d.querySelector('[data-ambient]').click();assert.ok(cover.querySelector('video'));
    d.querySelector('#copyWechat').click();assert.equal(d.querySelector('video'),null);app.key('Escape');
    const pref=app.window.matchMedia('(prefers-reduced-motion: reduce)');
    pref.matches=true;pref.dispatchEvent(new app.window.Event('change'));
    assert.equal(d.querySelector('video'),null);assert.equal(d.querySelector('[data-ambient]').hidden,true);
    tile.click();assert.ok(d.querySelector('#modal video'));app.key('Escape');
    app.dom.window.close();
  });

  test('touch, reduced motion and data saving do not fetch unwanted card previews',()=>{
    for(const config of [{mobile:true},{reduced:true},{saveData:true}]){
      const app=local(config),d=app.document, tile=d.querySelector('.sr-entry');
      app.visible(tile.querySelector('.sr-surface'),true);
      const enter=new app.window.Event('pointerenter');Object.defineProperty(enter,'pointerType',{value:'touch'});tile.dispatchEvent(enter);
      assert.equal(d.querySelector('video'),null);
      if(config.reduced || config.saveData){app.visible(d.querySelector('.sr-opening .sr-surface'),true);assert.equal(d.querySelector('video'),null);}
      app.dom.window.close();
    }
  });

  test('screening opens every original only on request, navigates, and releases media and restores focus',()=>{
    const app=local(),d=app.document,button=d.querySelector('.sr-feature-image');
    button.focus();button.click();
    const v=d.querySelector('#modal video');
    assert.ok(v._played);assert.equal(v.getAttribute('poster'),'assets/covers/mower-ai-tvc.webp');
    assert.equal(v.controls,false);assert.equal(v.preload,'none');
    for(const [index,id] of order.entries()){
      const work=app.evaluate(`works.find(w=>w.id===${id})`);
      assert.equal(v.getAttribute('src'),[work.cover,...work.images].find(p=>/\.mp4$/i.test(p)));
      assert.ok(exists(v.getAttribute('src')));assert.equal(d.querySelector('[data-title]').textContent,work.title);
      assert.equal(d.querySelector('[data-count]').textContent,`${String(index+1).padStart(2,'0')} / 12`);
      assert.ok(!d.querySelector('[data-credits]').textContent.includes('undefined'));
      app.key('ArrowRight');
    }
    assert.equal(d.querySelector('[data-title]').textContent,'割草机 AI TVC');
    app.key('ArrowLeft');assert.equal(d.querySelector('[data-count]').textContent,'12 / 12');
    d.querySelector('[data-ctl="next"]').click();
    v.dispatchEvent(new app.window.Event('ended'));assert.equal(d.querySelector('[data-next]').textContent,'播放下一部');
    const seek=d.querySelector('[data-seek]');
    Object.defineProperty(v,'readyState',{value:2});seek.value='7';seek.dispatchEvent(new app.window.Event('input'));
    assert.equal(v.currentTime,7);assert.equal(d.querySelector('[data-elapsed]').textContent,'00:07');
    const volume=d.querySelector('[data-volume]');volume.focus();
    volume.value='0.35';volume.dispatchEvent(new app.window.Event('input'));assert.equal(v.volume,0.35);
    app.key('ArrowRight');assert.equal(d.querySelector('[data-count]').textContent,'01 / 12');
    volume.value='0';volume.dispatchEvent(new app.window.Event('input'));assert.ok(v.muted);
    d.querySelector('[data-ctl="mute"]').click();assert.ok(!v.muted && v.volume>0);
    app.key('Escape');assert.ok(v._paused&&v._released);assert.equal(d.querySelector('#modal').children.length,0);
    assert.equal(d.activeElement,button);assert.equal(d.querySelector('video'),null);
    d.querySelector('[data-film="0"]').click();assert.match(d.querySelector('#modal video').src,/showreel\.mp4$/);
    d.querySelector('[data-ctl="close"]').click();assert.equal(d.querySelector('#modal video'),null);
    app.dom.window.close();
  });

  test('audio autoplay rejection retries muted; a media error still leaves playback and exit controls accessible',async()=>{
    const app=local(),d=app.document;
    let attempts=0;
    app.window.HTMLMediaElement.prototype.play=function(){
      attempts++;return this.muted?Promise.resolve():Promise.reject(new app.window.DOMException('gesture','NotAllowedError'));
    };
    d.querySelector('[data-film="30"]').click();await Promise.resolve();await Promise.resolve();
    const video=d.querySelector('#modal video');
    assert.equal(attempts,2);assert.ok(video.muted);assert.match(d.querySelector('.sr-notice').textContent,/静音/);
    d.querySelector('[data-ctl="mute"]').click();assert.equal(video.muted,false);
    video.dispatchEvent(new app.window.Event('error'));
    assert.equal(d.querySelector('.sr-notice a').href,video.src);
    d.querySelector('[data-ctl="close"]').click();assert.equal(d.querySelector('#modal video'),null);
    app.dom.window.close();
  });

  test('NEW 75 filmstrip uses real stills, thumbnail-only browsing and the existing keyboard lightbox',()=>{
    const app=local(),d=app.document;
    const frames=[...d.querySelectorAll('[data-frame]')];
    assert.equal(frames.length,34);assert.match(d.querySelector('.sr-board').textContent,/34 frames/);
    for(const f of frames)assert.match(f.querySelector('img').getAttribute('src'),/^_thumbs\//);
    frames[0].focus();frames[0].click();const box=d.querySelector('#lightbox');
    assert.match(box.querySelector('.lightbox-count').textContent,/1 \/ 34/);
    assert.ok(exists(box.querySelector('img').getAttribute('src')));
    app.key('ArrowRight');assert.equal(box.querySelector('.lightbox-count').textContent,'2 / 34');
    app.key('Escape');assert.equal(d.activeElement,frames[0]);app.dom.window.close();
  });

  test('desktop storyboard drifts by at most one frame and yields to manual browsing',()=>{
    const app=local(),strip=app.document.querySelector('.sr-filmstrip');
    Object.defineProperties(strip,{scrollWidth:{value:7300},clientWidth:{value:1000}});
    strip.firstElementChild.getBoundingClientRect=()=>({width:180});
    let top=app.window.innerHeight;
    strip.getBoundingClientRect=()=>({top,height:200});
    app.visible(strip,true);app.tick();assert.equal(strip.scrollLeft,0);
    top=100;app.window.dispatchEvent(new app.window.Event('scroll'));app.tick();
    assert.ok(strip.scrollLeft>0 && strip.scrollLeft<=180);
    strip.firstElementChild.focus();strip.scrollLeft=400;top=-90;
    app.window.dispatchEvent(new app.window.Event('scroll'));app.tick();assert.equal(strip.scrollLeft,400);
    app.dom.window.close();
    const reduced=local({reduced:true}),s=reduced.document.querySelector('.sr-filmstrip');
    Object.defineProperties(s,{scrollWidth:{value:7300},clientWidth:{value:1000}});
    s.scrollLeft=320;reduced.visible(s,true);reduced.window.dispatchEvent(new reduced.window.Event('scroll'));reduced.tick();
    assert.equal(s.scrollLeft,320);reduced.dom.window.close();
  });

  test('storyboard wheel browses frames only inside the strip; edges, sideways gestures and zoom stay native',()=>{
    const app=local(),d=app.document,strip=d.querySelector('.sr-filmstrip'),frame=strip.querySelector('img');
    Object.defineProperties(strip,{scrollWidth:{value:2900},clientWidth:{value:900}});
    const wheel=(options,target=frame)=>{
      const e=new app.window.WheelEvent('wheel',{bubbles:true,cancelable:true,...options});
      target.dispatchEvent(e);return e.defaultPrevented;
    };
    assert.equal(wheel({deltaY:-100}),false);
    assert.equal(wheel({deltaY:120}),true);assert.equal(strip.scrollLeft,120);
    for(const options of [{ctrlKey:true},{metaKey:true},{shiftKey:true},{deltaX:220},{cancelable:false}]){
      assert.equal(wheel({deltaY:100,...options}),false);assert.equal(strip.scrollLeft,120);
    }
    assert.equal(wheel({deltaY:100},d.querySelector('.sr-lifestyle')),false);assert.equal(strip.scrollLeft,120);
    assert.equal(wheel({deltaY:-1,deltaMode:1}),true);assert.ok(strip.scrollLeft<120 && strip.scrollLeft>0);
    assert.equal(wheel({deltaY:4,deltaMode:2}),true);assert.equal(strip.scrollLeft,2000);
    assert.equal(wheel({deltaY:60}),false);
    assert.equal(wheel({deltaY:-2005}),true);assert.equal(strip.scrollLeft,0);
    assert.equal(wheel({deltaY:-60}),false);app.dom.window.close();
  });
};
