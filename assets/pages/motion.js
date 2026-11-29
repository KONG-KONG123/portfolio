function createPortfolioPage() {
  const base = 'media/motion/screening/';
  const groups = [
    {zh:'产品动画', en:'Product Animation', ids:[21,30,34]},
    {zh:'AI 影像', en:'AI Films', ids:[24,28,31,32]},
    {zh:'生活方式短片', en:'Lifestyle Films', ids:[29,33,35,36]}
  ];
  const names = {37:'Mower / AI Commercial', 21:'NEW 75 Keyboard', 30:'TourBox', 34:'Robotic Mower',
    24:'Notebook / AI Study', 28:'Phone in Motion', 31:'Smart Pet Feeder', 32:'Mood / A Lifestyle Edit',
    29:'Laptop, On the Move', 33:'Handheld Fan', 35:'Slim Phone', 36:'Everyday Eyewear'};
  const two = n => String(n).padStart(2, '0');
  const time = t => `${two(Math.floor(t / 60))}:${two(Math.floor(t % 60))}`;
  const symbol = name => `<img class="sr-icon" src="assets/icons/screening/${name}.svg" width="20" height="20" alt="" aria-hidden="true">`;
  const films = new Map(works.filter(w => w.category === 'Motion').map(w => {
    const src = [w.cover, ...w.images].find(p => /\.mp4$/i.test(p));
    const poster = w.poster || window.PORTFOLIO_MEDIA[PortfolioRuntime.mediaKey(w.cover)]?.poster || w.cover;
    return [w.id, {...w, src, poster, en:names[w.id], duration:window.MotionMedia.durations[w.id], preview:base+`film-${w.id}.mp4`}];
  }));
  const order = [37, ...groups.flatMap(g => g.ids)];
  const reel = {id:0, title:'Studio Showreel', en:'空空Studio / 作品混剪', type:'Showreel', year:films.get(37).year,
    duration:window.MotionMedia.reelDuration, src:base+'showreel.mp4', poster:base+'opening.webp', desc:'产品动画、AI 影像与生活方式短片选段。'};
  const frames = films.get(21).images.filter(p => !/\.mp4$/i.test(p));
  const shotNumbers = ['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五'];
  function frameInfo(src) {
    const file = PortfolioRuntime.mediaKey(src).split('/').pop();
    const shot = file.match(/分镜_?([一二三四五六七八九十]+)/);
    const tc = file.match(/\((\d+)-(\d+)-(\d+)-(\d+)\)/);
    const tail = file.match(/(\d+)\.webp$/);
    const scene = shot ? shotNumbers.indexOf(shot[1]) + 1 : file.startsWith('平扫') ? 16 : file.startsWith('零件') ? 17 : 18;
    const stamp = tc ? tc.slice(1).map(two).join(':') : tail ? 'F.'+tail[1] : '';
    return {src, scene, stamp};
  }
  const board = frames.map(frameInfo).sort((a,b) => a.scene-b.scene || a.stamp.localeCompare(b.stamp));
  const craft = [['3D Animation','三维产品动画','用材质、布光与运动呈现产品结构。'],
    ['AI Film','AI 影像','从视觉概念到连续的动态镜头。'], ['Editing','剪辑与节奏','在动作和场景之间找到剪接点。'],
    ['Color','色彩与氛围','用光比与色调区分每部影片。']];

  function surface(film, mode, eager=false) {
    const attr = eager ? 'fetchpriority="high"' : 'loading="lazy"';
    const dims = mediaInfo(film.poster);
    const poster = `<img class="sr-poster" src="${escapeHTML(film.poster)}"${screenAttrs(film.poster,eager?'100vw':'auto, (max-width: 680px) 92vw, 55vw')} alt="" width="${dims.width || 1280}" height="${dims.height || 720}" decoding="async" ${attr}>`;
    return `<span class="sr-surface" data-preview-mode="${mode}" data-preview-id="${film.id}">
      ${eager ? renderOpeningArt(poster) : poster}
    </span>`;
  }
  const pauseButton = () => `<button class="sr-icon-button sr-ambient" type="button" data-ambient aria-label="暂停动态预览" title="暂停动态预览">${symbol('pause')}</button>`;
  const railControls = label => `<div class="sr-rail-controls" aria-label="${label}"><button class="sr-icon-button" type="button" data-step="-1" aria-label="向左浏览" title="向左浏览">${symbol('arrow-left')}</button><button class="sr-icon-button" type="button" data-step="1" aria-label="向右浏览" title="向右浏览">${symbol('arrow-right')}</button></div>`;
  function hero() {
    return `<section class="sr-opening" aria-labelledby="sr-title">
      ${surface(reel,'auto',true)}
      <div class="sr-opening-inner sr-inset">
        <div class="sr-opening-group"><div class="sr-kicker"><i></i> Screening Room <span>/</span> Chapter 03</div>
          <h1 id="sr-title" lang="en">Motion</h1><p>让静止的产品，拥有呼吸。</p></div>
        <button class="sr-watch sr-reel-open" type="button" data-film="0" aria-label="有声播放作品混剪">
          <span class="sr-play-disc">${symbol('play')}</span><span><strong>Play Showreel</strong><small>${time(reel.duration)} <i>/</i> Sound on</small></span></button>
        <div class="sr-slate"><span>${order.length} FILMS <i>/</i> ${board.length} NEW 75 STORYBOARD FRAMES <i>/</i> ${reel.year}</span>
          <div>${pauseButton()}<a href="#sr-note" aria-label="向下浏览">Scroll ${symbol('arrow-down')}</a></div></div>
      </div></section>`;
  }
  function featured() {
    const f = films.get(37);
    return `<section class="sr-feature sr-space" aria-labelledby="sr-feature-title">
      <div class="sr-section-line sr-inset"><span>Featured film</span><span>Spotlight / 01</span></div>
      <button class="sr-feature-image" id="film-37" type="button" data-film="37" aria-label="播放割草机 AI TVC">${surface(f,'auto')}</button>
      <div class="sr-feature-info sr-inset"><div><p class="sr-eyebrow">${f.en}</p><h2 id="sr-feature-title">${f.title}</h2></div>
        <dl class="sr-credits"><dt>Format</dt><dd>${f.type}</dd><dt>Runtime</dt><dd>${time(f.duration)}</dd><dt>Year</dt><dd>${f.year}</dd></dl>
        <div class="sr-feature-actions"><button class="sr-text-btn" type="button" data-film="37">${symbol('play')} Watch Film</button>${pauseButton()}</div></div></section>`;
  }
  function program(group, i) {
    const lifestyle = i === 2;
    return `<section class="sr-program sr-inset sr-space${lifestyle?' sr-lifestyle-program':''}" aria-labelledby="sr-program-${i}">
      <div class="sr-section-line"><span>Program / ${two(i+1)}</span><span>${two(group.ids.length)} films</span></div>
      <header class="sr-section-title"><h2 id="sr-program-${i}" lang="en">${group.en}</h2><p>${group.zh}</p></header>
      <div class="${lifestyle?'sr-lifestyle':'sr-entries'}">
      ${group.ids.map((id, j) => {const f = films.get(id);return `<button type="button" class="sr-entry" id="film-${id}" data-film="${id}" aria-label="播放${f.title}">
        ${surface(f,'intent')}
        <span class="sr-caption"><span class="sr-number">${two(i+1)} <i>/</i> ${two(j+1)}</span><strong lang="en">${f.en}</strong>
          <span class="sr-film-zh">${f.title}</span><span class="sr-entry-foot"><span>${time(f.duration)} <i>/</i> ${f.year}</span>${symbol('play')}</span></span>
      </button>`}).join('')}</div></section>`;
  }
  function storyboard() {
    return `<section class="sr-board sr-space sr-inset" aria-labelledby="sr-board-title">
      <div class="sr-section-line"><span>Storyboard</span><span>NEW 75 / ${board.length} frames</span></div>
      <header class="sr-section-title"><h2 id="sr-board-title">From Frame to Film</h2><p>镜头手稿</p>${railControls('NEW 75 分镜')}</header>
      <div class="sr-filmstrip" data-rail>${board.map((b,i)=>`<button type="button" data-frame="${i}" aria-label="查看 NEW 75 分镜 ${i+1}"><span><img src="${thumbnailFor(b.src)}" width="320" height="180" loading="lazy" decoding="async" alt=""></span><small><b>${two(i+1)}</b> ${b.stamp}</small></button>`).join('')}</div></section>`;
  }
  function render() {
    return `<div id="motion" class="sr-page">${hero()}
      <section id="sr-note" class="sr-note sr-inset"><header class="sr-section-line"><span>Director’s note</span><span>创作手记</span></header><p>我们用镜头、节奏与光，<br>讲述产品在时间里的样子。</p><span>Product animation · AI film · Lifestyle</span></section>
      ${featured()}${groups.map(program).join('')}${storyboard()}
      <section class="sr-craft sr-space sr-inset" aria-labelledby="sr-craft-title"><div class="sr-section-line"><h2 id="sr-craft-title">Craft</h2><span>制作手记</span></div>
        <div>${craft.map(([en,zh,copy])=>`<article><h3>${en}</h3><p>${zh}</p><small>${copy}</small></article>`).join('')}</div></section>
      <a class="sr-next sr-inset" id="next-project" href="${PortfolioRuntime.pageHref('nothing')}"><small>Next Chapter / 04 · Phone (2) Pro</small><strong>NOTHING</strong>${symbol('arrow-right')}</a></div>`;
  }
  function footer() {
    return `<footer id="contact" class="sr-footer sr-inset"><h2>Let’s create something together.</h2>
      <nav aria-label="联系方式"><button id="copyWechat" type="button">WeChat</button><button id="openEmail" type="button">Email</button>
      ${[['xiaohongshu','小红书'],['zcool','站酷'],['behance','Behance']].map(([key,label])=>`<a href="${escapeHTML(profile[key])}" target="_blank" rel="noopener noreferrer">${label}</a>`).join('')}</nav>
      <div><small>© ${reel.year} 空空Studio</small><a href="#motion">Top ${symbol('arrow-up')}</a></div></footer>`;
  }

  function followStoryboard(strip) {
    const fine=matchMedia('(hover: hover) and (pointer: fine)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const manual=new AbortController();
    let visible=false, pending=0;
    function draw() {
      pending=0;
      if(document.hidden || document.body.classList.contains('modal-open'))return;
      const rect=strip.getBoundingClientRect(), range=strip.scrollWidth-strip.clientWidth;
      const phase=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+rect.height)));
      strip.scrollLeft=phase*Math.max(0,Math.min(range,strip.firstElementChild.getBoundingClientRect().width));
    }
    function schedule(){if(!pending)pending=requestAnimationFrame(draw);}
    function sync(){
      const follow=visible && fine.matches && !reduced.matches && !navigator.connection?.saveData && !manual.signal.aborted;
      if(follow){window.addEventListener('scroll',schedule,{passive:true});schedule();}
      else{window.removeEventListener('scroll',schedule);cancelAnimationFrame(pending);pending=0;}
    }
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    const takeOver=()=>{manual.abort();io.disconnect();sync();};
    const section=strip.closest('section'), opts={signal:manual.signal,passive:true};
    for(const event of ['pointerdown','focusin','click'])section.addEventListener(event,takeOver,opts);
    strip.addEventListener('wheel',e=>{
      if(e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || (!e.deltaX && !e.deltaY))return;
      if(!manual.signal.aborted)takeOver();
      // Preserve native horizontal gestures and let the page scroll at either end.
      if(!e.cancelable || e.shiftKey || Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
      const limit=strip.scrollWidth-strip.clientWidth, left=strip.scrollLeft;
      if(limit<=0 || (e.deltaY>0 ? left>=limit-.5 : left<=.5))return;
      const unit=e.deltaMode===1 ? (parseFloat(getComputedStyle(strip).lineHeight)||16) : e.deltaMode===2 ? strip.clientWidth : 1;
      e.preventDefault();
      strip.scrollLeft=Math.max(0,Math.min(limit,left+e.deltaY*unit));
    },{passive:false});
    fine.addEventListener('change',sync,opts);reduced.addEventListener('change',sync,opts);
    navigator.connection?.addEventListener?.('change',sync,opts);
    io.observe(strip);
  }

  function mount({root,dialogs,openFrames}) {
    const controls = window.MotionScreening.mount({root,dialogs,films,order,reel,base,symbol,time});
    root.addEventListener('click', event => {
      const btn = event.target.closest('button');
      if (!btn) return;
      if (btn.hasAttribute('data-film')) controls.open(Number(btn.dataset.film));
      if (btn.hasAttribute('data-frame')) openFrames(board.map(b=>b.src), Number(btn.dataset.frame),
        root.querySelectorAll('[data-frame] img'));
    });
    for (const rail of root.querySelectorAll('[data-rail]')) {
      const buttons = rail.closest('section').querySelectorAll('[data-step]');
      const update = () => {
        const max = rail.scrollWidth - rail.clientWidth;
        buttons[0].disabled = rail.scrollLeft <= 1;
        buttons[1].disabled = rail.scrollLeft >= max - 1;
      };
      buttons.forEach(btn=>btn.addEventListener('click',()=>{
        const item = rail.firstElementChild;
        const width = item.getBoundingClientRect().width + (parseFloat(getComputedStyle(rail).columnGap) || 0);
        rail.scrollBy({left:Number(btn.dataset.step)*width*Math.max(1,Math.floor(rail.clientWidth/(width||1))),
          behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
      }));
      rail.addEventListener('scroll',update,{passive:true});
      new ResizeObserver(update).observe(rail); update();
    }
    followStoryboard(root.querySelector('.sr-filmstrip'));
    const io = new IntersectionObserver(entries=>{
      for (const e of entries) {
        if (e.target.classList.contains('sr-opening')) document.body.classList.toggle('sr-past-cover',!e.isIntersecting);
        else if (e.isIntersecting) {e.target.classList.add('sr-entered');io.unobserve(e.target);}
      }
    });
    io.observe(root.querySelector('.sr-opening')); io.observe(root.querySelector('.sr-note'));
  }
  return {key:'motion',render,footer,mount};
}
