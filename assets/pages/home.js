(() => {
  'use strict';

  const findAll = selector => Array.from(document.querySelectorAll(selector));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const observable = 'IntersectionObserver' in window;
  const insideViewport = {rootMargin: '-1px 0px'};
  const videos = findAll('video');
  const visibleVideos = new Set();
  const resumeAt = new WeakMap();
  const connection = navigator.connection;
  const inactiveLayers = '.hero-mode:not(.active), .hm-slide:not(.active), .hs-reel:not(.active)';

  function prepareStill(container) {
    const image = container?.querySelector('img[data-src]');
    if (image && !image.hasAttribute('src')) {
      if (image.dataset.srcset) image.srcset = image.dataset.srcset;
      image.src = image.dataset.src;
    }
    return image;
  }

  function syncVideo(video) {
    const limited = connection?.saveData || /2g/.test(connection?.effectiveType || '');
    if (video.closest(inactiveLayers)) {
      if (video.hasAttribute('src')) {
        resumeAt.set(video, video.currentTime);
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      return;
    }
    if (visibleVideos.has(video) && !limited) {
      if (!video.hasAttribute('src')) {
        video.src = video.dataset.src;
        if (resumeAt.get(video) > 0) video.currentTime = resumeAt.get(video);
      }
      if (video.paused) video.play().catch(() => {});
    } else if (!video.paused) {
      video.pause();
    }
  }

  if (observable) {
    for (const video of videos) {
      PortfolioRuntime.watchVisibility(video, visible => {
        if (visible) visibleVideos.add(video);
        else visibleVideos.delete(video);
        syncVideo(video);
      }, insideViewport);
    }
  }
  connection?.addEventListener?.('change', () => visibleVideos.forEach(syncVideo));

  function markButton(button, active, className = 'active') {
    button.classList.toggle(className, active);
    button.setAttribute('aria-pressed', String(active));
  }

  const modeButtons = findAll('[data-hero-btn]');
  const panels = findAll('[data-hero-panel]');
  function selectMode(mode) {
    if (!panels.some(panel => panel.dataset.heroPanel === mode)) return;
    panels.forEach(panel => panel.classList.toggle('active', panel.dataset.heroPanel === mode));
    modeButtons.forEach(button => markButton(button, button.dataset.heroBtn === mode));
    videos.forEach(syncVideo);
  }
  modeButtons.forEach(button => button.addEventListener('click', () => selectMode(button.dataset.heroBtn)));

  const cards = findAll('.hm-card');
  const slides = findAll('.hm-slide');
  for (const card of cards) {
    function preview() {
      prepareStill(slides.find(slide => slide.dataset.slide === card.dataset.preview));
      cards.forEach(item => item.classList.toggle('active', item === card));
      slides.forEach(slide => slide.classList.toggle('active', slide.dataset.slide === card.dataset.preview));
      videos.forEach(syncVideo);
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
      videos.forEach(syncVideo);
    });
  }

  const params = new URLSearchParams(location.search);
  selectMode(params.get('hero'));

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const pill = document.querySelector('#cursorPill');
    const monolith = document.querySelector('#heroMonolith');
    let bounds, pointer, monolithFrame = 0;
    const invalidateBounds = () => { bounds = null; };
    window.addEventListener('scroll', invalidateBounds, {passive:true});
    window.addEventListener('resize', invalidateBounds);
    monolith.addEventListener('pointermove', event => {
      pointer = event;
      if (monolithFrame) return;
      monolithFrame = requestAnimationFrame(() => {
        monolithFrame = 0;
        bounds ??= monolith.getBoundingClientRect();
        monolith.style.setProperty('--mx', (pointer.clientX - bounds.left) + 'px');
        monolith.style.setProperty('--my', (pointer.clientY - bounds.top) + 'px');
      });
    }, {passive:true});
    monolith.addEventListener('pointerleave', () => {
      cancelAnimationFrame(monolithFrame);
      monolithFrame = 0;
      invalidateBounds();
    });
    function movePill(event) {
      pill.style.transform = 'translate3d(' + (event.clientX + 18) + 'px,' + (event.clientY + 18) + 'px,0)';
    }
    for (const item of findAll('[data-pill]')) {
      item.addEventListener('pointermove', movePill, {passive:true});
      item.addEventListener('pointerenter', event => {
        movePill(event);
        pill.textContent = item.dataset.pill;
        pill.classList.add('on');
      });
      item.addEventListener('pointerleave', () => pill.classList.remove('on'));
    }
  }

  const chapters = findAll('.chapter');
  const clamp = value => Math.min(1, Math.max(0, value));
  function paintScroll() {
    if (motion.matches) return;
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
