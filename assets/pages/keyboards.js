function createPortfolioPage() {
  const order = [1, 3, 2, 4, 8, 9];
  const captions = {
    1: '办公桌面、电竞场景与结构拆解',
    2: '户外日光与深夜工作台',
    3: '白色桌面、环形灯光与三种配列',
    4: '居家场景与低轴侧面轮廓',
    8: '桌面配色、键帽与轴体习作',
    9: '空间叙事与概念主视觉'
  };
  const base = '作品集文件/';
  const hero = base + '双8k-10000_(0-00-00-00).webp';
  const portrait = base + '主图白正0000_(0-00-00-00).webp';
  const details = [
    {label:'Gift Box', title:'礼盒海报', file:'促销海报0000_(0-00-00-00).webp', ratio:1.7, focus:'68% 50%'},
    {label:'Mode Selector', title:'三模控制区', file:'三模0000_(0-00-00-00).webp', ratio:1.04, focus:'50% 75%'},
    {label:'Switch Study', title:'轴体拆解', file:'预热拆解轴体0007_(0-00-00-00)2.webp', ratio:.92, focus:'50% 52%'},
    {label:'Daylight Desk', title:'户外桌面', file:'户外场景0001_(0-00-00-00).webp', ratio:1.76, focus:'50% 50%'},
    {label:'Artisan Keycaps', title:'角色键帽', file:'场景0001_(0-00-00-00).webp', ratio:1.7, focus:'52% 55%'},
    {label:'Night Desk', title:'夜间工作台', file:'国内预热二_50000_(0-00-00-03).webp', ratio:.78, focus:'50% 68%'}
  ];
  const abilities = [['产品主视觉', 'Key Visual'], ['CMF 材质', 'Material'], ['结构爆炸', 'Exploded View'], ['场景电商', 'Commerce Scenes']];
  const number = n => String(n).padStart(2, '0');
  const renderCount = w => w.images.filter(src => !isVideo(src)).length;
  const sectionLabel = (number, name) => `<p class="kb-kicker"><span>${number}</span> / ${name}</p>`;
  const imageURL = src => decodeURIComponent(src).split('/').map(encodeURIComponent).join('/');

  function detailFrame({label, title, file, ratio, focus}, index) {
    const src = base + file;
    const sizes = `auto, (max-width: 680px) ${Math.ceil(ratio * 48)}vw, (max-width: 1048px) ${Math.ceil(ratio * 220)}px, (max-width: 2095px) ${Math.ceil(ratio * 21)}vw, ${Math.ceil(ratio * 440)}px`;
    return `<button type="button" data-detail="${index}" style="--frame-ratio:${ratio};--frame-focus:${focus}" aria-label="查看${title}大图">
      <span class="kb-film-image"><img loading="lazy" decoding="async" src="${imageURL(src)}"${screenAttrs(src, sizes)}${mediaDimensions(src)} alt=""></span>
      <span class="kb-film-caption"><span>${number(index + 1)} / ${label}</span>${title}</span></button>`;
  }

  function project(work, index, total) {
    const featured = index === 0, no = number(index + 1), count = renderCount(work);
    const personal = work.tags.includes('练习');
    return `<article class="kb-entry kb-entry-${no}" data-kind="${personal ? 'Personal' : 'Client'}">
      ${featured ? `<div class="kb-rule">${sectionLabel(no + ' / ' + number(total), 'Featured Project')}<span>Client Work</span></div>` : ''}
      <button type="button" class="work kb-project" id="kb-project-${work.id}" data-id="${work.id}" aria-label="查看 ${escapeHTML(work.title)}">
        <span class="kb-frame"><img src="${work.cover}"${screenAttrs(work.cover, featured?'auto, 94vw':'auto, (max-width: 680px) 92vw, 60vw')} alt=""${mediaDimensions(work.cover)} loading="lazy" decoding="async" style="object-position:${work.coverPosition || 'center'}"></span>
        <span class="kb-caption">${featured ? '' : `<span class="kb-no">${no}</span>`}
          <span><strong>${escapeHTML(work.title)}</strong><small>${captions[work.id]}</small></span>
          <span class="kb-caption-end">${work.year} · ${count} renders${featured ? '<span class="kb-view">View Project ↗</span>' : ''}</span>
        </span>
      </button></article>`;
  }

  function render() {
    const aigcHero = works.find(w => w.title === 'AIGC 鼠标概念') || works.find(w => w.category === 'AIGC') || works[8];
    const projects = order.map(id => works.find(w => w.id === id));
    const years = [...new Set(projects.map(w => w.year))].sort();
    const statement = ['用光影与材质，', '让每一把键盘都有被凝视的理由。'];
    return `<div id="rendering" class="kb-page">
      <section class="kb-opening" aria-labelledby="kb-title"><span class="kb-top-marker" aria-hidden="true"></span>
        ${renderOpeningArt(`<picture><source media="(max-width: 680px) and (orientation: portrait)" srcset="${screenSet(portrait) || imageURL(portrait)}" sizes="100vw">
          <img src="${imageURL(hero)}"${screenAttrs(hero,'100vw')} alt="WH 80 键盘产品主视觉" fetchpriority="high" decoding="async"${mediaDimensions(hero)}></picture>`)}
        <div class="kb-opening-inner kb-width"><div class="kb-lead">
          <p class="kb-kicker">Product Visualization <span>/ Chapter 01</span></p><h1 id="kb-title">KEYBOARDS</h1><p class="kb-subtitle">键盘产品视觉</p></div>
          <dl class="kb-facts"><div><dt>Projects</dt><dd>${number(projects.length)}</dd></div><div><dt>Renders</dt><dd>${projects.reduce((n,w) => n + renderCount(w), 0)}</dd></div><div><dt>Archive</dt><dd>${years.length === 1 ? years[0] : years[0] + '–' + years.at(-1)}</dd></div></dl>
          <a class="kb-scroll" href="#kb-statement">Scroll <span aria-hidden="true">↓</span></a></div>
      </section>
      <div class="kb-width"><section class="kb-statement kb-space" id="kb-statement">
        <div>${sectionLabel('01', 'Perspective')}<h2 aria-label="${statement.join('')}">${statement.map((line,i) => `<span class="kb-line" aria-hidden="true">${Array.from(line,(c,j) => `<span style="--n:${j + (i ? statement[0].length : 0)}">${c}</span>`).join('')}</span>`).join('')}</h2></div>
        <dl class="kb-abilities">${abilities.map(([a,b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      </section>
      <section aria-label="旗舰案例">${project(projects[0],0,projects.length)}</section>
      <section class="kb-selected kb-space"><div class="kb-heading"><h2>Selected Works</h2>
        <div class="kb-filters" role="group" aria-label="筛选索引作品">${['All','Client','Personal'].map((f,i) => `<button type="button" data-filter="${f}" aria-pressed="${i === 0}">${f}</button>`).join('')}</div></div>
        <div class="kb-grid">${projects.slice(1).map((w,i) => project(w,i+1,projects.length)).join('')}</div>
      </section></div>
      <section class="kb-details" id="kb-details" aria-labelledby="kb-details-title"><div class="kb-width"><div class="kb-heading"><h2 id="kb-details-title">Details Matter</h2>
        <div class="kb-controls">${[-1,1].map(dir => `<button type="button" data-step="${dir}" aria-controls="kb-film" aria-label="${dir < 0 ? '上一组细节' : '下一组细节'}" title="${dir < 0 ? '上一组细节' : '下一组细节'}"><span aria-hidden="true">${dir < 0 ? '←' : '→'}</span></button>`).join('')}</div></div>
        <div class="kb-film" id="kb-film">${details.map(detailFrame).join('')}</div></div></section>
      <a class="kb-next" href="${PortfolioRuntime.pageHref('aigc')}"><img src="${thumbnailFor(aigcHero.cover)}" alt="" loading="lazy" decoding="async"><span class="kb-next-inner kb-width"><span class="kb-kicker">Next Chapter / 02</span><strong>AIGC</strong><span class="kb-next-arrow" aria-hidden="true">↗</span></span></a>
    </div>`;
  }

  function mount({openFrames}) {
    const page = document.querySelector('.kb-page');
    const grid = page.querySelector('.kb-grid');
    page.querySelector('.kb-filters').addEventListener('click', e => {
      const target = e.target.closest('[data-filter]');
      if (!target) return;
      for (const b of target.parentNode.children) b.setAttribute('aria-pressed', String(b === target));
      for (const entry of grid.children) entry.hidden = target.dataset.filter !== 'All' && target.dataset.filter !== entry.dataset.kind;
    });
    const film = page.querySelector('.kb-film'), [prev,next] = page.querySelectorAll('[data-step]');
    const sync = () => {
      prev.disabled = film.scrollLeft <= 1;
      next.disabled = film.scrollLeft >= film.scrollWidth - film.clientWidth - 1;
    };
    for (const control of [prev,next]) control.onclick = () => {
      const offsets = Array.from(film.children, card => card.offsetLeft - film.firstElementChild.offsetLeft);
      const left = control === next
        ? offsets.find(offset => offset > film.scrollLeft + 1) ?? film.scrollWidth
        : offsets.reverse().find(offset => offset < film.scrollLeft - 1) ?? 0;
      film.scrollTo({left, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    };
    film.addEventListener('scroll', sync, {passive:true});
    new ResizeObserver(sync).observe(film);
    sync();
    film.addEventListener('click', e => {
      const button = e.target.closest('[data-detail]');
      if (!button) return;
      openFrames(details.map(detail => base + detail.file), Number(button.dataset.detail),
        film.querySelectorAll('[data-detail] img'));
    });
    const headerObserver = new IntersectionObserver(([entry]) => {
      document.body.classList.toggle('kb-scrolled', !entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    headerObserver.observe(page.querySelector('.kb-top-marker'));
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {page.querySelector('.kb-statement').classList.add('in-view'); observer.disconnect();}
    });
    observer.observe(page.querySelector('.kb-statement'));
    const credit = document.createElement('div');
    credit.className = 'kb-credit kb-width';
    credit.innerHTML = '<span>© 2026 空空Studio</span><span>Product Visualization</span>';
    document.querySelector('#contact').append(credit);
  }
  return {key:'keyboards', render, mount};
}
