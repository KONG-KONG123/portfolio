(() => {
  const frame = document.querySelector('.nothing-project iframe');
  let currentChapter;

  function openChapter() {
    const id = location.hash.slice(1);
    const section = /^s\d{2}$/.test(id) && frame.contentDocument?.getElementById(id);
    if (section && section !== currentChapter) section.scrollIntoView({behavior: 'instant', block: 'start'});
    currentChapter = section;
  }

  frame.addEventListener('portfolio:cover-ready', openChapter);
  frame.addEventListener('load', openChapter);
  window.addEventListener('hashchange', openChapter);
  openChapter();
})();
