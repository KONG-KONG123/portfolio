window.MotionScreening = (() => {
  function release(video) {
    video.pause();
    video.removeAttribute('src');
    video.querySelectorAll('source').forEach(node=>node.remove());
    video.load();
  }

  function ambient({root,films,reel,base,symbol}) {
    const surfaces = [...root.querySelectorAll('[data-preview-mode]')];
    const visible = new Map(), failed = new Set();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const connection = navigator.connection;
    let hovered, focused, finished, active, retiring, paused=false, away=false;
    function stop(fade=false) {
      retiring?.();
      if (!active) return;
      const {surface,video} = active;
      active=null;
      surface.classList.remove('sr-playing');
      if (!fade || !video.animate || video.readyState<2) {release(video); video.remove();return;}
      video.pause();
      const animation=video.animate([{opacity:1},{opacity:0}],{duration:350,easing:'ease-out'});
      const cleanup=()=>{
        if(retiring!==cleanup)return;
        retiring=null;clearTimeout(deadline);animation.cancel();release(video);video.remove();
      };
      const deadline=setTimeout(cleanup,450);
      retiring=cleanup;animation.finished.then(cleanup,cleanup);
    }
    const noAuto = () => reduced.matches || connection?.saveData;
    function sync() {
      const blocked = paused || noAuto() || away || document.hidden || document.body.classList.contains('modal-open');
      const valid = node => visible.get(node) > .12 && !failed.has(node);
      const intent = fine.matches && [hovered,focused].find(node => node && node !== finished && valid(node));
      const next = !blocked && (intent || surfaces.filter(s=>s.dataset.previewMode==='auto' && valid(s))
        .sort((a,b)=>visible.get(b)-visible.get(a))[0]);
      if (next && active?.surface === next) return;
      stop(!blocked && !next && active?.surface.dataset.previewMode==='intent' && valid(active.surface));
      if (!next) return;
      const id=Number(next.dataset.previewId), video=document.createElement('video');
      active={surface:next,video};
      const current=()=>active?.video===video;
      const fail=()=>{if(current()){failed.add(next);stop();}};
      video.className='sr-preview'; video.setAttribute('aria-hidden','true');
      video.tabIndex=-1; video.preload='metadata'; video.muted=true; video.defaultMuted=true; video.playsInline=true;
      video.loop=next.dataset.previewMode==='auto';
      video.disablePictureInPicture=true;
      video.addEventListener('playing',()=>{if(current()) next.classList.add('sr-playing');});
      video.addEventListener('ended',()=>{if(current() && !video.loop){finished=next;sync();}});
      video.addEventListener('error',fail);
      if (id===0) {
        for (const [src,type] of [[base+'ambient-reel.mp4','video/mp4'],[base+'showreel.webm','video/webm']]) {
          const source=document.createElement('source'); source.src=src; source.type=type;
          if (type==='video/webm') source.addEventListener('error',fail,{once:true});
          video.append(source);
        }
      } else video.src=films.get(id).preview;
      next.append(video);
      video.play()?.catch(fail);
    }
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries) visible.set(entry.target,entry.isIntersecting ? (entry.intersectionRatio ?? 1) : 0);
      sync();
    },{threshold:[0,.13,.35,.6,.85]});
    for(const surface of surfaces) {
      observer.observe(surface);
      if(surface.dataset.previewMode!=='intent') continue;
      const button=surface.closest('button');
      button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hovered=surface;finished=null;sync();}});
      button.addEventListener('pointerleave',()=>{if(hovered===surface)hovered=null;sync();});
      button.addEventListener('focus',()=>{if(button.matches(':focus-visible')){focused=surface;finished=null;sync();}});
      button.addEventListener('blur',()=>{if(focused===surface)focused=null;sync();});
    }
    function toggles(){
      for(const btn of root.querySelectorAll('[data-ambient]')){
        btn.hidden=!!noAuto();
        const label=paused?'恢复动态预览':'暂停动态预览';
        btn.setAttribute('aria-label',label); btn.title=label; btn.innerHTML=symbol(paused?'play':'pause');
      }
      sync();
    }
    root.querySelectorAll('[data-ambient]').forEach(b=>b.addEventListener('click',()=>{paused=!paused;toggles();}));
    reduced.addEventListener('change',toggles); connection?.addEventListener?.('change',toggles);
    fine.addEventListener('change',sync); document.addEventListener('visibilitychange',sync);
    document.addEventListener('portfolio:overlaychange',sync);
    window.addEventListener('pagehide',()=>{away=true;stop();});
    window.addEventListener('pageshow',()=>{away=false;sync();});
    toggles();
  }

  function theater({dialogs,films,order,reel,symbol,time}) {
    const modal=document.getElementById('modal');
    let session;
    function open(id) {
      if (session) {session.change(id);return;}
      const ac=new AbortController(), signal=ac.signal;
      const button=(key,label,icon)=>`<button type="button" class="sr-icon-button" data-ctl="${key}" title="${label}" aria-label="${label}">${symbol(icon)}</button>`;
      modal.innerHTML=`<div class="sr-theater" tabindex="-1">
        <header class="sr-theater-bar"><span>Screening Room</span><span data-count aria-live="polite"></span>
          ${button('close','关闭放映','x')}</header>
        <div class="sr-projector"><div class="sr-screen"><video playsinline preload="none"></video>
          <div class="sr-notice" role="status" hidden><span></span> <a target="_blank" rel="noopener" hidden>打开原片</a></div></div>
          <div class="sr-transport" role="group" aria-label="播放控制">
            ${button('play','播放','play')}<span class="sr-clock"><b data-elapsed>00:00</b> / <span data-length></span></span>
            <input type="range" data-seek min="0" step="0.1" value="0" aria-label="播放进度">
            ${button('mute','静音','volume-2')}<input type="range" data-volume min="0" max="1" step="0.05" value="1" aria-label="音量">
            ${button('fullscreen','全屏','maximize')}</div></div>
        <div class="sr-billing"><div><small data-en></small><h2 data-title></h2><p data-desc></p></div>
          <dl class="sr-credits" data-credits></dl></div>
        <nav class="sr-film-nav" aria-label="影片切换"><button data-ctl="prev" type="button">${symbol('arrow-left')} Prev film</button>
          <button data-ctl="next" type="button"><span data-next>Next film</span> ${symbol('arrow-right')}</button></nav></div>`;
      const host=modal.querySelector('.sr-theater'), q=s=>host.querySelector(s), video=q('video');
      const seek=q('[data-seek]'), notice=q('.sr-notice'), byCtl=k=>q(`[data-ctl="${k}"]`);
      const docOn=(ev,fn)=>document.addEventListener(ev,fn,{signal});
      let film, timer=0, revision=0, mutePreference=false, keyboard=false;
      function actionIcon(key, label, name) {
        const b=byCtl(key); b.title=label; b.setAttribute('aria-label',label); b.innerHTML=symbol(name);
      }
      function displayTime(){
        const max=Number.isFinite(video.duration)&&video.duration>0?video.duration:film.duration;
        const t=Math.max(0,Number(video.currentTime)||0);
        seek.max=max; seek.value=t;
        seek.style.setProperty('--progress',`${Math.min(100,100*t/max)}%`);
        seek.setAttribute('aria-valuetext',`${time(t)} / ${time(max)}`);
        q('[data-elapsed]').textContent=time(t); q('[data-length]').textContent=time(max);
      }
      function wake(){
        clearTimeout(timer); host.classList.remove('sr-idle');
        if(!video.paused && !video.ended && !keyboard && matchMedia('(pointer: fine)').matches)
          timer=setTimeout(()=>{if(!host.querySelector('.sr-transport :focus-visible'))host.classList.add('sr-idle');},2000);
      }
      function message(text='',link=false) {
        notice.hidden=!text; notice.querySelector('span').textContent=text;
        const a=notice.querySelector('a'); a.hidden=!link; a.href=film.src;
      }
      function play() {
        const turn=revision;
        const valid=()=>!signal.aborted && turn===revision && !modal.inert && !document.hidden;
        const failed=error=>{
          if(!valid() || error?.name==='AbortError')return;
          if(error?.name==='NotAllowedError' && !video.muted) {
            video.muted=true;message('已静音播放，可使用音量按钮开启声音。');
            video.play()?.catch(()=>{if(valid())message('按播放继续放映。');});
          } else if(error?.name==='NotAllowedError')message('按播放继续放映。');
          else message('此影片暂时无法播放。',true);
        };
        if(valid()) video.play()?.catch(failed);
      }
      function change(key) {
        const candidate=key===0?reel:films.get(key);
        if(!candidate)return;
        ++revision; film=candidate;
        video.pause(); video.poster=film.poster; video.src=film.src; video.muted=mutePreference;
        q('[data-count]').textContent=key?`${String(order.indexOf(key)+1).padStart(2,'0')} / ${order.length}`:'SHOWREEL';
        q('[data-title]').textContent=film.title;q('[data-en]').textContent=film.en;q('[data-desc]').textContent=film.desc;
        const credits=q('[data-credits]');credits.replaceChildren();
        for(const [label,value] of [['Format',film.type],['Length',time(film.duration)],['Year',film.year],['Role',film.role],['Tools',film.tools]]) {
          if(!value)continue;
          const dt=document.createElement('dt'),dd=document.createElement('dd');
          dt.textContent=label;dd.textContent=Array.isArray(value)?value.join(' · '):value;credits.append(dt,dd);
        }
        modal.setAttribute('aria-label',film.title);
        q('[data-next]').textContent='Next film'; message(); displayTime();wake();
        actionIcon('play','播放','play');actionIcon('mute',video.muted?'开启声音':'静音',video.muted?'volume-x':'volume-2');
        play();
      }
      const step=dir=>{const i=order.indexOf(film.id); change(order[i<0?(dir>0?0:order.length-1):(i+dir+order.length)%order.length]);};
      const toggle=()=>{if(video.paused||video.ended)play();else video.pause();wake();};
      function keydown(e) {
        if(e.altKey||e.ctrlKey||e.metaKey)return;
        keyboard=true;wake();
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}
        else if(e.key===' ' && !e.repeat && !e.target.closest('button,a,input')){e.preventDefault();toggle();}
      }
      host.addEventListener('click',e=>{
        if(e.target===video){toggle();return;}
        const k=e.target.closest('[data-ctl]')?.dataset.ctl;
        if(k==='close')dialogs.close(modal);
        if(k==='next'||k==='prev')step(k==='next'?1:-1);
        if(k==='play')toggle();
        if(k==='mute'){
          const silent=video.muted || video.volume===0;
          if(silent && video.volume===0)video.volume=1;
          mutePreference=video.muted=!silent;if(silent)message();wake();
        }
        if(k==='fullscreen'){
          if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});
          else if(host.requestFullscreen)host.requestFullscreen()?.catch(()=>{});
          else video.webkitEnterFullscreen?.();
        }
      },{signal});
      byCtl('fullscreen').hidden=!(host.requestFullscreen||video.webkitEnterFullscreen);
      docOn('fullscreenchange',()=>actionIcon('fullscreen',document.fullscreenElement?'退出全屏':'全屏',document.fullscreenElement?'minimize':'maximize'));
      for(const name of ['loadedmetadata','durationchange','timeupdate'])video.addEventListener(name,()=>{if(film)displayTime();},{signal});
      video.addEventListener('playing',()=>{if(!video.muted)message();actionIcon('play','暂停','pause');wake();},{signal});
      video.addEventListener('pause',()=>{actionIcon('play','播放','play');wake();},{signal});
      const volume=q('[data-volume]');
      video.addEventListener('volumechange',()=>{
        const level=video.muted?0:video.volume;
        volume.value=level;volume.style.setProperty('--progress',`${level*100}%`);
        volume.setAttribute('aria-valuetext',`${Math.round(level*100)}%`);
        actionIcon('mute',level?'静音':'开启声音',level?'volume-2':'volume-x');
      },{signal});
      volume.addEventListener('input',()=>{
        video.volume=Number(volume.value);mutePreference=video.muted=video.volume===0;
        if(!video.muted)message();wake();
      },{signal});
      video.addEventListener('ended',()=>{q('[data-next]').textContent='播放下一部';actionIcon('play','重新播放','play');wake();},{signal});
      video.addEventListener('error',()=>{if(film && modal.classList.contains('open'))message('此影片暂时无法播放。',true);},{signal});
      seek.addEventListener('input',()=>{if(video.readyState>=1){video.currentTime=Number(seek.value);displayTime();}wake();},{signal});
      host.addEventListener('focusin',wake,{signal});
      host.addEventListener('pointermove',()=>{keyboard=false;wake();},{signal,passive:true});
      docOn('visibilitychange',()=>{if(document.hidden)video.pause();});
      window.addEventListener('pagehide',()=>dialogs.close(modal),{signal});
      docOn('portfolio:overlaychange',()=>{
        if(!modal.classList.contains('open')){++revision;ac.abort();clearTimeout(timer);session=null;}
        else if(modal.inert)video.pause();
      });
      session={change};
      dialogs.show(modal,'放映厅',keydown);
      host.focus({preventScroll:true});
      change(id);
    }
    return {open};
  }

  return {mount(options){ambient(options);return theater(options);}};
})();
