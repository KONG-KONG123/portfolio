// Included in the gallery script and in the standalone NOTHING document.
function createLightboxImages(stage, status, loadingText, errorText) {
  const requests = new Map();
  let selection = 0;
  let cancelIdle = () => {};

  function previewFor(frame) {
    const img = frame.thumb;
    return img?.currentSrc || img?.getAttribute('srcset')?.trim().split(/\s+/)[0] ||
      img?.getAttribute('src') || frame.src;
  }

  function request(src, priority) {
    const key = new URL(src, document.baseURI).href;
    let item = requests.get(key);
    if (item) {
      if (priority === 'high' || item.image.fetchPriority === 'low') item.image.fetchPriority = priority;
      return item;
    }
    const image = new Image();
    image.decoding = 'async';
    image.fetchPriority = priority;
    item = {image, decoded:false, failed:false};
    let ready;
    if (image.decode) {
      image.src = src;
      ready = image.decode();
    } else {
      ready = new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = src;
      });
    }
    item.ready = ready.then(() => { item.decoded = true; }, () => { item.failed = true; });
    requests.set(key, item);
    return item;
  }

  function discard(key, item) {
    requests.delete(key);
    if (!item.image.complete) item.image.removeAttribute('src');
  }

  function clear(keepDisplayed = false) {
    selection++;
    cancelIdle();
    for (const [key, item] of requests) discard(key, item);
    if (!keepDisplayed) stage.replaceChildren();
    status.hidden = true;
  }

  function show(frames, index, alt) {
    const turn = ++selection;
    cancelIdle();
    const frame = frames[index];
    const preview = previewFor(frame);
    const fullURL = new URL(frame.src, document.baseURI).href;
    const previewURL = new URL(preview, document.baseURI).href;
    const adjacent = [...new Set([(index + 1) % frames.length, (index + frames.length - 1) % frames.length])]
      .filter(i => i !== index).map(i => frames[i]);
    const nearby = new Set(adjacent.flatMap(next => [next.src, previewFor(next)])
      .map(src => new URL(src, document.baseURI).href));
    for (const [key, item] of requests) {
      if (item.failed || (key !== previewURL && key !== fullURL && !(item.decoded && nearby.has(key)))) {
        discard(key, item);
      }
    }

    const original = requests.get(fullURL);
    const first = original?.decoded ? original : request(preview, 'high');
    const full = first === original || previewURL === fullURL ? first : request(frame.src, 'auto');
    function display(item) {
      item.image.alt = alt;
      item.image.style.visibility = '';
      if (stage.firstElementChild !== item.image) stage.replaceChildren(item.image);
      status.hidden = true;
    }
    if (first.decoded || (first.image.complete && first.image.naturalWidth)) {
      display(first);
    } else {
      first.image.alt = alt;
      first.image.style.visibility = 'hidden';
      stage.replaceChildren(first.image);
      status.textContent = loadingText;
      status.hidden = false;
    }
    function update() {
      if (turn !== selection) return;
      if (full.decoded) display(full);
      else if (first.decoded) display(first);
      else if (first.failed && full.failed) {
        stage.replaceChildren();
        status.textContent = errorText;
        status.hidden = false;
      }
    }
    if (first !== full) first.ready.then(update);
    full.ready.then(() => {
      update();
      if (turn !== selection || full.failed || !adjacent.length) return;
      const connection = navigator.connection;
      if (connection?.saveData || /2g/.test(connection?.effectiveType || '')) return;
      const warm = () => {
        if (turn !== selection || document.hidden) return;
        for (const next of adjacent) {
          const src = connection?.effectiveType === '3g' ? previewFor(next) : next.src;
          request(src, 'low');
        }
      };
      if (window.requestIdleCallback && window.cancelIdleCallback) {
        const id = window.requestIdleCallback(warm);
        cancelIdle = () => window.cancelIdleCallback(id);
      } else {
        const id = setTimeout(warm, 120);
        cancelIdle = () => clearTimeout(id);
      }
    });
  }
  return {show, clear};
}
