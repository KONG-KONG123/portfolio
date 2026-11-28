(() => {
  'use strict';

  const findAll = selector => Array.from(document.querySelectorAll(selector));
  const opening = document.querySelector('#overture');
  const clips = findAll('.ov-clip');
  const dots = findAll('[data-ov-btn]');
  const caption = document.querySelector('#ovCap');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const observable = 'IntersectionObserver' in window;
  const insideViewport = {rootMargin: '-1px 0px'};
  const visibleVideos = new Set();
  const inactiveLayers = '.ov-clip:not(.on), .hero-mode:not(.active), .hm-slide:not(.active), .hs-reel:not(.active)';

  function prepareStill(container) {
    const image = container?.querySelector('img[data-src]');
    if (image && !image.hasAttribute('src')) {
      if (image.dataset.srcset) image.srcset = image.dataset.srcset;
      image.src = image.dataset.src;
    }
    return image;
  }

  function syncVideo(video) {
    if (visibleVideos.has(video) && !video.closest(inactiveLayers) && !navigator.connection?.saveData) {
      if (video.paused) video.play().catch(() => {});
    } else if (!video.paused) {
      video.pause();
    }
  }

  if (observable) {
    for (const video of findAll('video')) {
      PortfolioRuntime.watchVisibility(video, visible => {
        if (visible) visibleVideos.add(video);
        else visibleVideos.delete(video);
        syncVideo(video);
      }, insideViewport);
    }
  }

  function markButton(button, active, className = 'active') {
    button.classList.toggle(className, active);
    button.setAttribute('aria-pressed', String(active));
  }

  let openingIndex = 0;
  let openingVisible = false;
  let openingTimer, warmTimer, selection = 0;
  function scheduleOpening() {
    clearTimeout(openingTimer);
    clearTimeout(warmTimer);
    if (openingVisible && !navigator.connection?.saveData) {
      const next = (openingIndex + 1) % clips.length;
      warmTimer = setTimeout(() => prepareStill(clips[next]), 3500);
      openingTimer = setTimeout(() => selectClip(next), 5000);
    }
  }
  function selectClip(index) {
    const intent = ++selection;
    clearTimeout(openingTimer);
    clearTimeout(warmTimer);
    const image = prepareStill(clips[index]);
    if (image && !image.complete && image.decode) {
      image.decode().then(() => { if (intent === selection) showClip(index); },
        () => { if (intent === selection) scheduleOpening(); });
    } else showClip(index);
  }
  function showClip(index) {
    openingIndex = index;
    clips.forEach((clip, i) => clip.classList.toggle('on', i === index));
    dots.forEach((dot, i) => markButton(dot, i === index, 'on'));
    caption.textContent = clips[index].dataset.cap;
    visibleVideos.forEach(syncVideo);
    scheduleOpening();
  }

  dots.forEach((dot, index) => {
    dot.addEventListener('pointerenter', () => prepareStill(clips[index]));
    dot.addEventListener('focus', () => prepareStill(clips[index]));
    dot.addEventListener('click', () => selectClip(index));
  });
  if (observable) {
    PortfolioRuntime.watchVisibility(opening, visible => {
      openingVisible = visible;
      scheduleOpening();
    }, insideViewport);
  }

  const modeButtons = findAll('[data-hero-btn]');
  const panels = findAll('[data-hero-panel]');
  function selectMode(mode) {
    if (!panels.some(panel => panel.dataset.heroPanel === mode)) return;
    panels.forEach(panel => panel.classList.toggle('active', panel.dataset.heroPanel === mode));
    modeButtons.forEach(button => markButton(button, button.dataset.heroBtn === mode));
    visibleVideos.forEach(syncVideo);
  }
  modeButtons.forEach(button => button.addEventListener('click', () => selectMode(button.dataset.heroBtn)));

  const cards = findAll('.hm-card');
  const slides = findAll('.hm-slide');
  for (const card of cards) {
    function preview() {
      prepareStill(slides.find(slide => slide.dataset.slide === card.dataset.preview));
      cards.forEach(item => item.classList.toggle('active', item === card));
      slides.forEach(slide => slide.classList.toggle('active', slide.dataset.slide === card.dataset.preview));
      visibleVideos.forEach(syncVideo);
    }
    card.addEventListener('pointerenter', preview);
    card.addEventListener('focus', preview);
  }

  const shots = findAll('[data-shot]');
  const reels = findAll('[data-reel]');
  const shotLabel = document.querySelector('#scopeLabel');
  for (const shot of shots) {
    shot.addEventListener('click', () => {
      shots.forEach(button => markButton(button, button === shot));
      reels.forEach(reel => reel.classList.toggle('active', reel.dataset.reel === shot.dataset.shot));
      shotLabel.textContent = shot.dataset.shotTitle;
      visibleVideos.forEach(syncVideo);
    });
  }

  const params = new URLSearchParams(location.search);
  selectMode(params.get('hero'));

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const pill = document.querySelector('#cursorPill');
    const monolith = document.querySelector('#heroMonolith');
    window.addEventListener('pointermove', event => {
      pill.style.transform = 'translate3d(' + (event.clientX + 18) + 'px,' + (event.clientY + 18) + 'px,0)';
      const rect = monolith.getBoundingClientRect();
      if (rect.top < innerHeight && rect.bottom > 0) {
        monolith.style.setProperty('--mx', event.clientX + 'px');
        monolith.style.setProperty('--my', (event.clientY - rect.top) + 'px');
      }
    }, {passive: true});
    for (const item of findAll('[data-pill]')) {
      item.addEventListener('pointerenter', () => {
        pill.textContent = item.dataset.pill;
        pill.classList.add('on');
      });
      item.addEventListener('pointerleave', () => pill.classList.remove('on'));
    }
  }

  const center = document.querySelector('#ovCenter');
  const chapters = findAll('.chapter');
  const clamp = value => Math.min(1, Math.max(0, value));
  function paintScroll() {
    if (motion.matches) return;
    const progress = clamp(scrollY / (opening.offsetHeight || innerHeight));
    center.style.transform = 'translateY(' + (-36 * progress) + 'px)';
    center.style.opacity = Math.max(0, 1 - 1.2 * progress);
    for (const chapter of chapters) {
      const rect = chapter.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) continue;
      const travel = Math.max(1, rect.height - innerHeight);
      const remaining = Math.pow(1 - clamp(-rect.top / (travel * 0.72)), 3);
      const frame = chapter.querySelector('.frame');
      frame.style.clipPath = 'inset(' + (24 * remaining) + '% ' + (26 * remaining) + '% round ' + (8 * remaining) + 'px)';
      frame.firstElementChild.style.transform = 'scale(' + (1 + 0.28 * remaining) + ')';
    }
  }

  let scrollFrame = 0;
  function queueScroll() {
    if (!scrollFrame && !motion.matches) {
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        paintScroll();
      });
    }
  }
  window.addEventListener('scroll', queueScroll, {passive: true});
  window.addEventListener('resize', queueScroll);
  motion.addEventListener('change', queueScroll);
  paintScroll();

  const reveals = findAll('.reveal');
  if (observable) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      }
    }, {threshold: 0.14});
    document.documentElement.classList.add('has-reveals');
    reveals.forEach(element => observer.observe(element));
  }

  if (params.has('y') && Number.isFinite(Number(params.get('y')))) {
    window.addEventListener('load', () => {
      window.scrollTo(0, Number(params.get('y')) * innerHeight);
      reveals.forEach(element => element.classList.add('in'));
    }, {once: true});
  }
})();
