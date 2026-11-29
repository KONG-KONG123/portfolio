// Homepage and case study use the portfolio eye without the gallery renderer.
(() => {
  'use strict';
  document.body.insertAdjacentHTML('beforeend', `<button id="eyeTracker" type="button" hidden aria-label="联系方式，双击展开，方向键移动，Home 键复位" title="拖动眼睛，双击展开联系方式" aria-keyshortcuts="Enter Space ArrowUp ArrowDown ArrowLeft ArrowRight Home" aria-expanded="false" aria-controls="eyeContacts">
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" focusable="false">
      <defs><clipPath id="eyeTrackerClip"><path d="M30 6H70A24 24 0 0 1 94 30V70A24 24 0 0 1 70 94H30A24 24 0 0 1 6 70V30A24 24 0 0 1 30 6Z" /></clipPath></defs>
      <path class="eye-body" d="M30 6H70A24 24 0 0 1 94 30V70A24 24 0 0 1 70 94H30A24 24 0 0 1 6 70V30A24 24 0 0 1 30 6Z" />
      <g clip-path="url(#eyeTrackerClip)" fill="#fafafa"><g data-eye><rect /></g><g data-eye><rect /></g></g>
    </svg>
  </button>
  <div id="eyeContacts" role="group" aria-label="联系方式" hidden>
    <button type="button" data-eye-contact="wechat" title="微信" aria-label="微信"><img class="contact-symbol" loading="lazy" src="logo/contact-wechat.svg" width="28" height="28" alt="" /></button>
    <button type="button" data-eye-contact="email" title="邮箱" aria-label="邮箱"><img class="contact-symbol" loading="lazy" src="logo/contact-mail.svg" width="28" height="28" alt="" /></button>
    <a data-eye-contact="xiaohongshu" target="_blank" rel="noopener noreferrer" title="小红书" aria-label="小红书"><img loading="lazy" src="logo/xiaohongshu.svg" width="28" height="28" alt="" /></a>
    <a data-eye-contact="zcool" target="_blank" rel="noopener noreferrer" title="站酷" aria-label="站酷"><img loading="lazy" src="logo/zhanku123.svg" width="28" height="28" alt="" /></a>
    <a data-eye-contact="behance" target="_blank" rel="noopener noreferrer" title="Behance" aria-label="Behance"><img loading="lazy" src="logo/Behance.svg" width="28" height="28" alt="" /></a>
  </div>
  <div id="wechatModal" class="studio-contact-overlay" aria-hidden="true" inert></div>`);
  const menu = document.getElementById('eyeContacts');
  for (const link of menu.querySelectorAll('a')) link.href = profile[link.dataset.eyeContact];

  const overlay = document.getElementById('wechatModal');
  const dialogs = PortfolioRuntime.createDialogs();
  const wechatLink = document.getElementById('homeWechat');
  const qr = wechatLink?.getAttribute('href') || '作品集文件/wechat-qr.webp';
  function showContact(kind) {
    const isWechat = kind === 'wechat';
    const label = isWechat ? '微信号' : '邮箱';
    const value = isWechat ? profile.wechat : profile.email;
    overlay.innerHTML = `<div class="studio-contact-card" lang="zh-CN">
      <button type="button" class="studio-contact-close" data-close aria-label="关闭联系方式">×</button>
      <h2>${isWechat ? '扫码加微信' : '邮箱联系'}</h2>
      ${isWechat ? '<img class="studio-contact-qr" width="679" height="695" alt="空空Studio 微信二维码">' : ''}
      <label for="studio-contact-value">${label}</label>
      <input id="studio-contact-value" readonly spellcheck="false">
      <div class="studio-contact-actions"><button type="button" data-copy>复制${label}</button>
        ${isWechat ? '' : '<a data-mail>写邮件 ↗</a>'}</div>
      <p class="studio-contact-status" role="status" aria-live="polite"></p></div>`;
    const field = overlay.querySelector('input');
    field.value = value;
    if (isWechat) overlay.querySelector('.studio-contact-qr').src = qr;
    else overlay.querySelector('[data-mail]').href = 'mailto:' + value;
    dialogs.show(overlay, isWechat ? '微信联系' : '邮箱联系');
  }
  window.openWechat = () => showContact('wechat');
  window.openEmail = () => showContact('email');
  window.closeWechat = () => dialogs.close(overlay);
  wechatLink?.addEventListener('click', event => {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey || document.getElementById('effectsStyles')?.media === 'print') return;
    event.preventDefault();
    window.openWechat();
  });
  overlay.addEventListener('click', async event => {
    if (event.target === overlay || event.target.closest('[data-close]')) {
      window.closeWechat();
      return;
    }
    if (!event.target.closest('[data-copy]')) return;
    const field = overlay.querySelector('input');
    const status = overlay.querySelector('[role="status"]');
    try {
      await navigator.clipboard.writeText(field.value);
      status.textContent = '已复制';
    } catch {
      if (!field.isConnected) return;
      field.focus();
      field.select();
      status.textContent = document.execCommand?.('copy') ? '已复制' : '已选中，可手动复制';
    }
  });
})();
