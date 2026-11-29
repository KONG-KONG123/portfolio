const journalArt = {
  contents: {'personal-tech':[12,5], 'smart-home':[15,31], 'work-living':[18,0], outdoor:[20,17], archive:[11,5]},
  plates: {mouse:[[12,0]], camera:[[13,4],[13,3],[13,25]], vacuum:[[15,0],[15,17],[16,11]], washer:[[17,17]], chair:[[18,0]], mower:[[19,24]]},
  editor:[13,10], brief:[12,2], proofs:[[12,0],[12,1],[12,7],[12,18]], final:[12,5], archiveId:11,
  proof: ([id,i]) => `assets/journal/proofs/${id}-${i}.webp`
};

function createPortfolioPage() {
  const originals = new Map(works.filter(work => work.category === 'AIGC').map(work => [work.id, work]));
  const stories = [
    {key:'mouse', ids:[12], folio:'01.1', en:'Mouse Concept', zh:'鼠标概念', layout:'panorama',
      description:'镂空外壳里透出的冷光，与月尘、冰晶和金属表面相遇。', alt:['冰晶与冷光中的镂空鼠标']},
    {key:'camera', ids:[13], folio:'01.2', en:'Action Camera', zh:'手持运动相机', layout:'collage',
      description:'从扬尘中的整机轮廓，到窗边桌面上的实物尺度，最后看摇杆的纹理和快门按钮。', quote:'镜头即是叙事。', alt:['扬尘中完整的口袋云台相机','窗边笔记本和咖啡杯旁的相机','摇杆纹理与橙色快门按钮特写']},
    {key:'vacuum', ids:[15,16], folio:'02.1', en:'Robot Vacuum Series', zh:'扫地机系列', layout:'triptych',
      description:'把两轮探索放在一起：从透明外壳里的机械结构，看到产品在家中的尺度。', alt:['浅色背景下的透明机身','尘土中的扫地机','扫地机内部结构透视']},
    {key:'washer', ids:[17], folio:'02.2', en:'Washer Concept', zh:'洗衣机概念', layout:'split',
      description:'门圈、滚筒与柜体的几何关系，是家电融入室内空间的起点。', alt:['衣帽间内嵌入柜体的洗衣机']},
    {key:'chair', ids:[18], folio:'03.1', en:'Ergonomic Chair', zh:'人体工学椅', layout:'split-left',
      description:'日光落在椅背与扶手上。用不同的工作空间，考察一把椅子的轮廓和姿态。', alt:['窗边日光下的人体工学椅']},
    {key:'mower', ids:[19,20], folio:'04.1', en:'Robotic Mower', zh:'除草机系列', layout:'panorama',
      description:'从坡地到开阔的草场，两组图像把车身结构、地形和自然光放在同一尺度下。', alt:['山地草场上的机械除草机']},
    {key:'collection', ids:[11], folio:'A.01', en:'Product Collection', zh:'产品合集', layout:'archive',
      description:'八种场景，八种观看产品的方式。'}
  ];
  const chapters = [
    {slug:'personal-tech', n:'01', en:'Personal Tech', zh:'随身科技', subjects:'Mouse · Action Camera', page:'04', keys:['mouse','camera']},
    {slug:'smart-home', n:'02', en:'Smart Home', zh:'智能家居', subjects:'Robot Vacuum · Washer', page:'12', keys:['vacuum','washer']},
    {slug:'work-living', n:'03', en:'Work & Living', zh:'工作与生活', subjects:'Ergonomic Chair', page:'20', keys:['chair']},
    {slug:'outdoor', n:'04', en:'Outdoor', zh:'户外装备', subjects:'Robotic Mower', page:'26', keys:['mower']}
  ];
  const archive = {slug:'archive', n:'A', en:'Archive', zh:'概念合集', subjects:'Product Collection', page:'32'};
  const index = [...chapters, archive];
  const byKey = new Map(stories.map(story => {
    const parts = story.ids.map(id => originals.get(id));
    const images = [...new Set(parts.flatMap(work => work.images.concat(work.cover)))];
    const entry = {...parts[0], title:story.zh, desc:story.description, images,
      tags:[...new Set(parts.flatMap(work => work.tags))]};
    return [story.key, {...story, entry}];
  }));
  const count = [...byKey.values()].reduce((n, s) => n + s.entry.images.length, 0);
  const conceptCount = new Set(stories.flatMap(s => s.ids)).size;
  const two = value => String(value).padStart(2, '0');
  const frame = ([id, i]) => originals.get(id).images[i];
  const url = src => PortfolioRuntime.mediaKey(src).split('/').map(encodeURIComponent).join('/');
  const arrow = (direction='out') => `<span class="cj-arrow cj-arrow-${direction}" aria-hidden="true">${icon('arrow')}</span>`;

  function photo(ref, alt, sizes) {
    const src = frame(ref);
    const {width,height} = mediaInfo(src);
    const original = url(src), proofWidth = Math.min(768,width);
    const display = screenSet(src).split(', ').filter(candidate => candidate && !candidate.endsWith(' '+width+'w') && !candidate.endsWith(' '+proofWidth+'w'));
    const candidates = [...display, journalArt.proof(ref)+' '+proofWidth+'w'];
    if (width > proofWidth) candidates.push(original+' '+width+'w');
    return `<img src="${original}" srcset="${candidates.join(', ')}" sizes="${sizes}" width="${width}" height="${height}" loading="lazy" decoding="async" alt="${escapeHTML(alt)}">`;
  }

  function cover() {
    const src = originals.get(12).cover;
    return `<section id="aigc" class="cj-cover" aria-labelledby="cj-title">
      <div class="cj-cover-art">${renderOpeningArt(`<img src="${url(src)}"${screenAttrs(src,'(max-width: 680px) 100vw, (min-width: 2233px) 1920px, 86vw')} width="1920" height="815" fetchpriority="high" decoding="async" alt="月面上的镂空鼠标，壳体内透出紫色光线">`)}</div>
      <div class="cj-inset cj-cover-inner">
        <div class="cj-imprint cj-mono"><span>KONGKONG CONCEPT JOURNAL</span><span>Chapter 02 · Issue 02</span><time datetime="2026-11">Nov 2026</time></div>
        <div class="cj-mast"><h1 id="cj-title" aria-label="AIGC">${[...'AIGC'].map((c,i)=>`<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('')}</h1>
          <p>AI-powered<br><em>Creative Imaging</em></p></div>
        <div class="cj-cover-bottom"><div class="cj-lines"><span class="cj-mono">In this issue</span>
          ${chapters.map(ch => `<a href="#${ch.slug}"><i>${ch.n}</i> ${ch.zh}</a>`).join('')}</div>
          <div class="cj-cover-credit cj-mono"><span>Fig. 01 / Lunar Mouse</span><strong>${two(conceptCount)} Concepts · ${count} Images</strong></div></div>
      </div></section>`;
  }

  function contents() {
    return `<section class="cj-inset cj-contents" id="contents" aria-labelledby="cj-contents-title">
      <header class="cj-heading"><h2 id="cj-contents-title">Contents<span>目录</span></h2><span class="cj-mono">Issue 02 / Index</span></header>
      <nav class="cj-rows" aria-label="本期目录">${index.map(ch => {
        const ref = journalArt.contents[ch.slug], {width,height} = mediaInfo(frame(ref));
        return `<a class="cj-row" href="#${ch.slug}" data-preview="${journalArt.proof(ref)}" data-width="${width}" data-height="${height}">
        <span class="cj-mono cj-number">${ch.n}</span><strong>${ch.en}</strong><span class="cj-row-zh">${ch.zh}</span><span class="cj-row-sub">${ch.subjects}</span><span class="cj-page">p.${ch.page} ${arrow('down')}</span></a>`;
      }).join('')}</nav>
      <div class="cj-preview" hidden aria-hidden="true"><img alt="" decoding="async"></div></section>`;
  }

  function note() {
    return `<section class="cj-note" aria-labelledby="cj-note-title"><div class="cj-inset">
      <div class="cj-rule"><h2 id="cj-note-title" class="cj-mono">Editor’s Note</h2><span class="cj-mono">p.03</span></div>
      <blockquote>AI 不是替代想象，<br><span>而是让想象更快地抵达画面。</span></blockquote>
      <div class="cj-note-byline"><figure>${photo(journalArt.editor,'手中的运动相机','(max-width: 680px) 88px, 152px')}</figure>
        <div><p>本期从桌面上一只鼠标出发，经过起居室与工作间，最后走入草场。九组概念里，产品不只是一张白底图：光线、材质和它所在的环境，共同决定我们如何看它。</p><cite>空空Studio <span class="cj-mono">/ Editor</span></cite></div></div>
      </div></section>`;
  }

  function spread(s) {
    const slots = {
      panorama:'(min-width: 1920px) 1920px, 100vw',
      collage:['(max-width: 680px) calc(100vw - 36px), (min-width: 1920px) 1120px, 60vw',
        '(max-width: 680px) 45vw, (min-width: 1920px) 560px, 30vw'],
      triptych:'(max-width: 680px) calc(100vw - 36px), (min-width: 1920px) 620px, 30vw',
      split:'(max-width: 680px) calc(100vw - 36px), (min-width: 1920px) 960px, 50vw'
    };
    const plates = journalArt.plates[s.key].map((ref,i) => {
      const size = s.layout === 'collage' ? slots.collage[Math.min(i,1)] : slots[s.layout] || slots.split;
      return `<figure class="cj-plate">${photo(ref,s.alt[i],size)}</figure>`;
    }).join('');
    return `<article class="cj-spread cj-layout-${s.layout}" aria-labelledby="cj-${s.key}">
      <div class="cj-plates">${plates}</div><div class="cj-story-copy">
        <span class="cj-mono cj-number">Plate ${s.folio}${s.ids.length > 1 ? ' / Vol. 01 + 02' : ''} · ${s.entry.year}</span>
        ${s.quote ? `<p class="cj-quote">“${s.quote}”</p>` : ''}
        <h3 id="cj-${s.key}">${s.en}</h3><p class="cj-story-zh">${s.zh}</p><p class="cj-description">${s.description}</p>
        ${projectLink(s)}</div></article>`;
  }

  function projectLink(s) {
    return `<button class="cj-project-link" type="button" data-journal-project="${s.key}" aria-label="查看${s.zh}，${s.entry.images.length}张图">${two(s.entry.images.length)} Images ${arrow()}</button>`;
  }

  function chapter(ch) {
    const selected = ch.keys.map(k=>byKey.get(k));
    const concepts = selected.reduce((n,s)=>n+s.ids.length,0);
    const images = selected.reduce((n,s)=>n+s.entry.images.length,0);
    return `<section class="cj-chapter" id="${ch.slug}" aria-labelledby="cj-ch-${ch.n}">
      <header class="cj-inset cj-chapter-head"><div class="cj-rule"><span class="cj-mono">Concept Journal / Chapter ${ch.n}</span><span class="cj-mono">p.${ch.page}</span></div>
        <div class="cj-chapter-intro"><span class="cj-outline" aria-hidden="true">${ch.n}</span><div><p class="cj-mono cj-number">${two(concepts)} ${concepts === 1 ? 'Concept' : 'Concepts'} · ${images} Images</p>
          <h2 id="cj-ch-${ch.n}">${ch.en}</h2><p class="cj-chapter-zh">${ch.zh}</p></div></div></header>
      ${selected.map(spread).join('')}</section>`;
  }

  function contactSheet() {
    const s = byKey.get('collection');
    return `<section id="archive" class="cj-archive cj-inset" aria-labelledby="cj-archive-title"><div class="cj-rule"><span class="cj-mono">Contact Sheet / p.32</span><span class="cj-mono">${two(s.entry.images.length)} Frames</span></div>
      <header class="cj-heading"><h2 id="cj-archive-title">Archive<span>产品合集</span></h2>${projectLink(s)}</header>
      <div class="cj-film">${s.entry.images.map((_,i)=>`<button type="button" data-journal-frame="${i}" aria-label="查看产品合集第 ${i+1} 张"><span class="cj-film-image">${photo([journalArt.archiveId,i],'','(max-width: 680px) 46vw, (max-width: 1100px) 23vw, (min-width: 1920px) 225px, 12vw')}</span><span class="cj-film-caption"><i>KK / 02</i> ${two(i+1)}</span></button>`).join('')}</div></section>`;
  }

  function process() {
    return `<section class="cj-method cj-inset" aria-labelledby="cj-method-title">
      <header class="cj-heading"><h2 id="cj-method-title">Process<span>从提示词到产品</span></h2><span class="cj-mono">Study / Mouse</span></header>
      <ol class="cj-steps">
        <li><span class="cj-mono cj-number">01 / 需求与参考</span><h3>Brief</h3><div class="cj-step-art">${photo(journalArt.brief,'鼠标侧面的外形研究','(max-width: 800px) 46vw, (min-width: 1920px) 440px, 23vw')}</div><p>从轮廓入手：让镂空结构同时交代重量感与握持方向。</p></li>
        <li><span class="cj-mono cj-number">02 / 提示词构建</span><h3>Prompt</h3><div class="cj-step-art cj-keywords"><span>画面关键词</span><code>lattice shell<br>lunar surface<br>violet backlight</code></div><p>把结构、场景与光线拆开描述，为画面的变化留出空间。</p></li>
        <li><span class="cj-mono cj-number">03 / 生成与筛选</span><h3>Generate</h3><div class="cj-step-art cj-proofs">${journalArt.proofs.map(ref=>photo(ref,'鼠标光线与场景变体','(max-width: 800px) 23vw, (min-width: 1920px) 220px, 12vw')).join('')}</div><p>并排比较同一主体在不同环境里的轮廓与反射。</p></li>
        <li><span class="cj-mono cj-number">04 / 细节与成片</span><h3>Refine</h3><div class="cj-step-art">${photo(journalArt.final,'月面鼠标成片','(max-width: 800px) 46vw, (min-width: 1920px) 440px, 23vw')}</div><p>回到成片，检查金属边缘、内部灯效与地面投影是否一致。</p></li>
      </ol></section>`;
  }

  function footer() {
    return `<footer class="cj-back" id="contact"><a class="cj-next" href="${PortfolioRuntime.pageHref('motion')}"><img loading="lazy" decoding="async" src="assets/covers/mower-ai-tvc.webp" alt=""><div class="cj-next-copy cj-inset"><div class="cj-rule cj-mono"><span>Next Chapter</span><span>03 / 04</span></div><strong>Motion ${arrow()}</strong><span class="cj-mono">Dynamic Product Storytelling</span></div></a>
      <div class="cj-inset cj-colophon"><div><p class="cj-mono">Colophon / Contact</p><h2>Let’s create together.</h2></div>
      <nav aria-label="合作联系"><button id="copyWechat" type="button">WeChat</button><button id="openEmail" type="button">Email</button>
        ${[['小红书',profile.xiaohongshu],['站酷',profile.zcool],['Behance',profile.behance]].map(([name,href])=>`<a href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">${name} ${arrow()}</a>`).join('')}</nav></div>
      <div class="cj-inset cj-end cj-mono"><span>© 2026 空空Studio · Concept Journal</span><a href="#aigc">Top ${arrow('up')}</a></div></footer>`;
  }

  function mount({root,openProject,openFrames}) {
    root.addEventListener('click', e => {
      const project = e.target.closest('[data-journal-project]');
      const thumb = e.target.closest('[data-journal-frame]');
      if (project) openProject(byKey.get(project.dataset.journalProject).entry);
      if (thumb) openFrames(byKey.get('collection').entry.images, Number(thumb.dataset.journalFrame),
        root.querySelectorAll('[data-journal-frame] img'));
    });

    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const narrow = matchMedia('(max-width: 680px)');
    const allowed = () => fine.matches && !reduce.matches && !navigator.connection?.saveData && !document.hidden;
    const preview = root.querySelector('.cj-preview'), previewImage = preview.firstElementChild;
    const rows = root.querySelector('.cj-rows');
    let raf = 0, point = null;
    function place() {
      raf = 0;
      if (!point || preview.hidden) return;
      const {x,y} = point, w = preview.offsetWidth, h = preview.offsetHeight;
      const left = x + w + 28 <= innerWidth ? x + 20 : Math.max(8,x-w-20);
      const top = Math.max(8,Math.min(y-h*.5,innerHeight-h-8));
      preview.style.transform = `translate3d(${left}px,${top}px,0)`;
    }
    function hide() { if (preview.hidden) return; preview.hidden = true; point = null; if (raf) cancelAnimationFrame(raf); raf = 0; }
    function show(row,x,y) {
      if (!allowed() || narrow.matches || !row) return hide();
      if (previewImage.getAttribute('src') !== row.dataset.preview) {
        previewImage.style.visibility = 'hidden';
        previewImage.width = Number(row.dataset.width);
        previewImage.height = Number(row.dataset.height);
        previewImage.src = row.dataset.preview;
      }
      point = {x,y};
      if (preview.hidden) { preview.hidden = false; place(); }
      else if (!raf) raf = requestAnimationFrame(place);
    }
    previewImage.addEventListener('load',()=>{ previewImage.style.visibility = ''; place(); });
    previewImage.addEventListener('error',hide);
    rows.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') show(e.target.closest('.cj-row'),e.clientX,e.clientY); },{passive:true});
    rows.addEventListener('focusin', e => {
      const row = e.target.closest('.cj-row');
      if (row && allowed()) { const r = row.getBoundingClientRect(); show(row,r.left+r.width*.63,r.top+r.height*.5); }
    });
    for (const event of ['pointerleave','focusout','click']) rows.addEventListener(event,hide);
    rows.addEventListener('keydown',e=>{if (e.key === 'Escape') hide();});
    window.addEventListener('scroll',hide,{passive:true});
    window.addEventListener('resize',hide,{passive:true});
    narrow.addEventListener('change',hide);

    const next = root.querySelector('.cj-next');
    let clip = null;
    function stop() {
      if (!clip) return;
      const old = clip; clip = null;
      old.pause(); old.removeAttribute('src'); old.load(); old.remove();
    }
    function play() {
      if (!allowed() || clip) return;
      const v = document.createElement('video'); clip = v;
      v.muted = true; v.playsInline = true; v.loop = true; v.tabIndex = -1;
      v.setAttribute('aria-hidden','true'); v.className = 'cj-next-film';
      v.addEventListener('playing',()=>v.classList.add('is-playing'),{once:true});
      v.addEventListener('error',()=>{if (clip === v) stop();},{once:true});
      v.src = 'assets/journal/motion-preview.mp4'; next.prepend(v);
      v.play()?.catch(()=>{if (clip === v) stop();});
    }
    next.addEventListener('pointerenter',e=>{if(e.pointerType !== 'touch') play();});
    next.addEventListener('pointerleave',stop);
    next.addEventListener('focus',play); next.addEventListener('blur',stop);
    const reset = () => { hide(); stop(); };
    const visibility = new IntersectionObserver(entries=>{if (!entries[0].isIntersecting) stop();});
    visibility.observe(next);
    for (const mq of [fine,reduce]) mq.addEventListener('change',reset);
    document.addEventListener('visibilitychange',reset);
    document.addEventListener('portfolio:overlaychange',reset);
    window.addEventListener('pagehide',reset);

    if (!reduce.matches) {
      const observer = new IntersectionObserver(entries=>entries.forEach(item=>{
        if (item.isIntersecting) { item.target.classList.add('cj-printed'); observer.unobserve(item.target); }
      }),{threshold:.15});
      root.querySelectorAll('.cj-plates').forEach(el=>observer.observe(el));
    }
  }

  return {key:'aigc', render:()=>cover()+contents()+note()+chapters.map(chapter).join('')+contactSheet()+process(),footer,mount};
}
