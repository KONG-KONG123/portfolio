(() => {
  const frame = document.querySelector('.nothing-project iframe');

  function openChapter() {
    const id = location.hash.slice(1);
    if (/^s\d{2}$/.test(id)) {
      frame.contentDocument?.getElementById(id)?.scrollIntoView({behavior: 'instant', block: 'start'});
    }
  }

  frame.addEventListener('load', openChapter);
  window.addEventListener('hashchange', openChapter);
  openChapter();
})();
