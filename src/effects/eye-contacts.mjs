const BUTTON_SIZE = 44;

export function contactPositions({x, y, size, bounds}) {
  const cx = x + size / 2, cy = y + size / 2;
  const right = bounds.right + size, bottom = bounds.bottom + size;
  const leftHalf = cx < (bounds.left + right) / 2;
  const upperHalf = cy < (bounds.top + bottom) / 2;
  const direction = upperHalf ? (leftHalf ? 45 : 135) : (leftHalf ? 315 : 225);
  const radius = size / 2 + 54;
  const points = Array.from({length:5}, (_, i) => {
    const angle = (direction - 67.5 + i * 33.75) * Math.PI / 180;
    return {x:cx + Math.cos(angle) * radius - BUTTON_SIZE / 2, y:cy + Math.sin(angle) * radius - BUTTON_SIZE / 2};
  });
  // Shift the fan as one unit so edge correction cannot stack the buttons.
  const minX = Math.min(...points.map(p => p.x)), maxX = Math.max(...points.map(p => p.x)) + BUTTON_SIZE;
  const minY = Math.min(...points.map(p => p.y)), maxY = Math.max(...points.map(p => p.y)) + BUTTON_SIZE;
  const dx = Math.max(bounds.left - minX, Math.min(0, right - maxX));
  const dy = Math.max(bounds.top - minY, Math.min(0, bottom - maxY));
  return points.map(p => ({x:p.x + dx, y:p.y + dy}));
}

export function createEyeContacts(trigger, win) {
  const doc = trigger.ownerDocument, menu = doc.getElementById('eyeContacts');
  const buttons = [...menu.querySelectorAll('[data-eye-contact]')];
  let geometry;
  const listeners = [];
  const on = (target, name, fn, options) => {
    target.addEventListener(name, fn, options);
    listeners.push(() => target.removeEventListener(name, fn, options));
  };

  function place(next) {
    geometry = next;
    if (menu.hidden) return;
    contactPositions(geometry).forEach((point, i) => {
      buttons[i].style.left = `${point.x}px`;
      buttons[i].style.top = `${point.y}px`;
      buttons[i].style.setProperty('--contact-index', i);
    });
  }

  function close(restoreFocus = false) {
    if (menu.hidden) return;
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus({preventScroll:true});
  }

  function toggle(keyboard = false) {
    if (!menu.hidden) { close(keyboard); return; }
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    place(geometry);
    if (keyboard) buttons[0].focus({preventScroll:true});
  }

  on(menu, 'click', event => {
    const button = event.target.closest('[data-eye-contact]');
    if (!button) return;
    event.stopPropagation();
    close(true);
    const action = button.dataset.eyeContact;
    if (action === 'wechat' || action === 'email') {
      // Replacing an already-open contact dialog must not remove the floating controls.
      if (doc.getElementById('wechatModal')?.classList.contains('open')) win.closeWechat();
      if (action === 'wechat') win.openWechat();
      else win.openEmail();
    }
  });
  on(doc, 'pointerdown', event => {
    if (!trigger.contains(event.target) && !menu.contains(event.target)) close();
  }, true);
  on(doc, 'focusin', event => {
    if (!trigger.contains(event.target) && !menu.contains(event.target)) close();
  });
  on(doc, 'keydown', event => {
    if (menu.hidden || event.key !== 'Escape') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    close(true);
  }, true);
  on(menu, 'keydown', event => {
    const index = buttons.indexOf(doc.activeElement);
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + buttons.length - 1) % buttons.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;
    else return;
    event.preventDefault();
    event.stopPropagation();
    buttons[next].focus({preventScroll:true});
  });
  return {
    place, close, toggle,
    moveTo(host) {
      close();
      if (menu.parentElement !== host) host.append(menu);
      menu.inert = false;
    },
    destroy() { close(); listeners.forEach(remove => remove()); }
  };
}
