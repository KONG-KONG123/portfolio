// Eye geometry adapted from Bencho Watcher. See THIRD_PARTY_NOTICES.txt.
import {createEyeContacts} from './eye-contacts.mjs';
import {createEyeWave} from './eye-wave.mjs';

const STORAGE_KEY = 'portfolio-eye-position-v1';
const HINT_KEY = 'portfolio-eye-invitation-v1';
const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

export function startEyeTracker(element, win = window) {
  if (!element) return () => {};
  const doc = element.ownerDocument;
  const eyes = [...element.querySelectorAll('[data-eye]')];
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const contacts = createEyeContacts(element, win);
  const wave = createEyeWave(element);
  const loader = doc.getElementById('pageLoader');
  const hint = doc.createElement('span');
  hint.className = 'eye-hint';
  hint.lang = 'en';
  hint.setAttribute('aria-hidden', 'true');
  const hello = doc.createElement('span');
  hello.className = 'eye-hello';
  hello.textContent = 'Oh, hi!';
  const gesture = doc.createElement('span');
  gesture.className = 'eye-gesture';
  hint.append(hello, gesture);
  const nativeTitle = element.getAttribute('title');
  element.removeAttribute('title');
  element.append(hint);
  const listeners = [];
  const on = (target, type, fn, options) => {
    target?.addEventListener(type, fn, options);
    listeners.push(() => target?.removeEventListener(type, fn, options));
  };
  let position = null, bounds, x = 0, y = 0, size = 100, drag = null;
  let raf = 0, blinkTimer = 0, last = 0, blinkStart = null, disposed = false;
  let lastTap = null, ignoreDoubleClickUntil = 0;
  let hintTimer = 0, invited = false;
  let pointerOver = false, waveStart = null, winkStart = null;
  let eyeCenterX = 50, eyeCenterY = 50;
  try { invited = win.sessionStorage.getItem(HINT_KEY) === '1'; } catch {}
  const gaze = {x:0, y:0, vx:0, vy:0, tx:0, ty:0};
  try {
    const saved = JSON.parse(win.localStorage.getItem(STORAGE_KEY));
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
      position = {x:clamp(saved.x, 0, 1), y:clamp(saved.y, 0, 1)};
    }
  } catch { /* Storage is optional, including for file:// previews. */ }

  function remember() {
    position = {
      x:(x - bounds.left) / (bounds.right - bounds.left || 1),
      y:(y - bounds.top) / (bounds.bottom - bounds.top || 1)
    };
    try { win.localStorage.setItem(STORAGE_KEY, JSON.stringify(position)); } catch {}
  }

  function rememberInvitation() {
    if (invited) return;
    invited = true;
    try { win.sessionStorage.setItem(HINT_KEY, '1'); } catch {}
  }

  function hideHint() {
    win.clearTimeout(hintTimer);
    hint.classList.remove('is-visible');
  }

  function showHint(input, brief = false) {
    if (doc.hidden || drag || (loader && !loader.hidden) || element.getAttribute('aria-expanded') === 'true' ||
        doc.querySelector('[role="dialog"].open, .studio-contact-overlay.open')) return false;
    gesture.textContent = input === 'touch' ? 'Tap twice to chat' : input === 'keyboard' ? 'Press Enter to chat' : 'Double-click to chat';
    if (!motion.matches && !hint.classList.contains('is-visible')) {
      winkStart = win.performance.now();
      wake();
    }
    hint.classList.add('is-visible');
    rememberInvitation();
    win.clearTimeout(hintTimer);
    if (brief) hintTimer = win.setTimeout(hideHint, 3200);
    return true;
  }

  function startWave() {
    if (motion.matches || doc.hidden || disposed || drag || waveStart !== null) return;
    waveStart = win.performance.now();
    wave.draw(0, eyeCenterX, eyeCenterY, pointerOver);
    wave.show();
    wake();
  }

  function stopWave() {
    waveStart = null;
    wave.hide();
  }

  function toggleContacts(keyboard = false) {
    rememberInvitation();
    hideHint();
    contacts.toggle(keyboard);
  }

  function place(nextX, nextY) {
    x = clamp(nextX, bounds.left, bounds.right);
    y = clamp(nextY, bounds.top, bounds.bottom);
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
    element.style.right = element.style.bottom = 'auto';
    hint.classList.toggle('from-left', x < (bounds.left + bounds.right) / 2);
    hint.classList.toggle('below', y - bounds.top < 64);
    contacts.place({x, y, size, bounds});
  }

  function measure() {
    endDrag();
    const view = win.visualViewport;
    const width = view?.width || win.innerWidth, height = view?.height || win.innerHeight;
    const left = view?.offsetLeft || 0, top = view?.offsetTop || 0;
    element.style.maxWidth = element.style.maxHeight = '';
    const css = win.getComputedStyle(element);
    const value = name => parseFloat(css.getPropertyValue(name)) || 0;
    const gap = value('--edge-gap') || 10;
    size = Math.min(parseFloat(css.width) || 100, width - gap * 2, height - gap * 2);
    size = Math.max(1, size);
    element.style.maxWidth = element.style.maxHeight = `${size}px`;
    bounds = {
      left:left + gap + value('--safe-left'),
      top:top + gap + value('--safe-top'),
      right:left + width - size - gap - value('--safe-right'),
      bottom:top + height - size - gap - value('--safe-bottom')
    };
    bounds.right = Math.max(bounds.left, bounds.right);
    bounds.bottom = Math.max(bounds.top, bounds.bottom);
    if (position) place(bounds.left + position.x * (bounds.right - bounds.left), bounds.top + position.y * (bounds.bottom - bounds.top));
    else place(bounds.right, bounds.bottom - (width <= 640 ? 60 : 72));
  }

  function paint(lid = 1, wink = 0, lift = 0) {
    const yaw = Math.asin(clamp(gaze.x, -0.92, 0.92));
    const pitch = -Math.asin(clamp(gaze.y, -0.92, 0.92));
    eyeCenterX = eyeCenterY = 0;
    eyes.forEach((group, i) => {
      const x0 = i ? 0.19 : -0.19, z0 = Math.sqrt(1 - x0 * x0);
      const x1 = x0 * Math.cos(yaw) + z0 * Math.sin(yaw);
      const z1 = -x0 * Math.sin(yaw) + z0 * Math.cos(yaw);
      const y2 = -z1 * Math.sin(pitch), z2 = z1 * Math.cos(pitch);
      const near = clamp(z2, 0, 1), k = 0.45 + 0.55 * near;
      const w = 9 * k * (0.7 + 0.3 * near);
      const h = Math.max(0.6, 15 * k * lid * (1 - (i ? .9 : .1) * wink));
      const px = 50 + x1 * 50, py = 50 + y2 * 50 - lift * (i ? 1.4 : 2.1);
      eyeCenterX += px / eyes.length; eyeCenterY += py / eyes.length;
      const rect = group.firstElementChild;
      for (const [key, value] of Object.entries({x:-w / 2, y:-h / 2, width:w, height:h, rx:Math.min(4.5, w / 2, h / 2)})) rect.setAttribute(key, value.toFixed(3));
      group.setAttribute('transform', `translate(${px.toFixed(3)} ${py.toFixed(3)}) rotate(${(64 * gaze.x * gaze.y).toFixed(3)})`);
      group.style.opacity = z2 < 0.05 ? '0' : '1';
    });
  }

  function scheduleBlink() {
    win.clearTimeout(blinkTimer);
    if (!disposed && !doc.hidden && !motion.matches) blinkTimer = win.setTimeout(() => {
      if (!invited && showHint(win.matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse', true)) scheduleBlink();
      else blink();
    }, 2600 + Math.random() * 3200);
  }

  function blink() {
    if (doc.hidden || motion.matches) return;
    blinkStart = win.performance.now();
    wake();
  }

  function step(now) {
    raf = 0;
    if (doc.hidden || disposed) return;
    const dt = last ? Math.min(2.5, (now - last) / 16.67) : 1;
    last = now;
    const poseChanged = gaze.x !== gaze.tx || gaze.y !== gaze.ty || blinkStart !== null || winkStart !== null;
    let moving = false;
    for (const axis of ['x', 'y']) {
      const v = `v${axis}`, target = `t${axis}`;
      gaze[v] += ((gaze[target] - gaze[axis]) * 0.06 - gaze[v] * 0.274) * dt;
      gaze[axis] += gaze[v] * dt;
      if (Math.abs(gaze[v]) + Math.abs(gaze[target] - gaze[axis]) > 0.0002) moving = true;
      else { gaze[axis] = gaze[target]; gaze[v] = 0; }
    }
    let lid = 1;
    if (blinkStart !== null) {
      const progress = (now - blinkStart) / 160;
      if (progress >= 1) { blinkStart = null; scheduleBlink(); }
      else lid = 1 - 0.9 * Math.sin(Math.max(0, progress) * Math.PI);
    }
    let wink = 0, lift = 0;
    if (winkStart !== null) {
      const p = clamp((now - winkStart) / 430, 0, 1);
      lift = Math.sin(Math.PI * p);
      wink = Math.sin(Math.PI * clamp((p - .18) / .59, 0, 1)) ** 2;
      if (p === 1) winkStart = null;
    }
    if (poseChanged || moving) paint(lid, wink, lift);
    if (waveStart !== null) {
      const elapsed = Math.max(0, now - waveStart);
      if (pointerOver || elapsed < wave.tapDuration) wave.draw(elapsed, eyeCenterX, eyeCenterY, pointerOver);
      else stopWave();
    }
    if (moving || blinkStart !== null || winkStart !== null || waveStart !== null) raf = win.requestAnimationFrame(step);
    else last = 0;
  }

  function wake() {
    if (disposed || doc.hidden || motion.matches || raf) return;
    raf = win.requestAnimationFrame(step);
  }

  function aim(event) {
    if (doc.hidden || motion.matches || drag || (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen')) return;
    const dx = event.clientX - x - size / 2, dy = event.clientY - y - size / 2;
    const distance = Math.hypot(dx, dy) || 1;
    const reach = Math.max(60, Math.min(win.innerWidth, win.innerHeight) * 0.28);
    const far = Math.min(0.85, Math.tanh(distance / reach) * 0.9);
    gaze.tx = dx / distance * far;
    gaze.ty = dy / distance * far;
    wake();
  }

  function center() { gaze.tx = gaze.ty = 0; wake(); }

  function endDrag(event) {
    if (!drag || (event?.pointerId !== undefined && event.pointerId !== drag.id)) return;
    const {id, moved, pointerType} = drag;
    drag = null;
    element.classList.remove('is-dragging');
    if (element.hasPointerCapture?.(id)) element.releasePointerCapture(id);
    if (moved) {
      remember();
      ignoreDoubleClickUntil = win.performance.now() + 500;
    }
    if (event?.type === 'pointerup' && !moved && pointerType === 'touch') {
      const now = win.performance.now();
      if (lastTap && now - lastTap.time < 360 && Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 24) {
        toggleContacts();
        lastTap = null;
        ignoreDoubleClickUntil = now + 500;
      } else {
        lastTap = {time:now, x:event.clientX, y:event.clientY};
        showHint('touch', true);
        startWave();
      }
    } else lastTap = null;
    if (event?.type === 'pointerup' && pointerType !== 'touch') {
      pointerOver = event.clientX >= x && event.clientX <= x + size && event.clientY >= y && event.clientY <= y + size;
      if (pointerOver) startWave();
      else stopWave();
    }
  }

  function reset() {
    contacts.close();
    endDrag();
    position = null;
    try { win.localStorage.removeItem(STORAGE_KEY); } catch {}
    measure();
    center();
  }

  function resumeHover() {
    if (!doc.hidden && win.matchMedia('(any-hover: hover)').matches && element.matches(':hover')) {
      pointerOver = true;
      startWave();
    }
  }

  function visibility(event) {
    pointerOver = false;
    stopWave();
    hideHint();
    contacts.close();
    win.cancelAnimationFrame(raf);
    win.clearTimeout(blinkTimer);
    raf = 0; last = 0; blinkStart = winkStart = null;
    endDrag();
    Object.keys(gaze).forEach(key => { gaze[key] = 0; });
    paint();
    scheduleBlink();
    if (event?.type !== 'blur') resumeHover();
  }

  function followDialog() {
    // Keep the control inside the active focus trap, including nested lightboxes.
    const top = [...doc.querySelectorAll('[role="dialog"].open')].find(node => !node.inert);
    const host = top || doc.body;
    if (element.parentElement !== host) { pointerOver = false; stopWave(); hideHint(); host.append(element); }
    element.inert = false;
    contacts.moveTo(host);
    endDrag();
  }

  on(element, 'pointerenter', event => {
    if (event.pointerType === 'touch') return;
    pointerOver = true;
    showHint('mouse', true);
    startWave();
  });
  on(element, 'pointerleave', event => {
    if (event.pointerType === 'touch') return;
    pointerOver = false;
    stopWave();
    hideHint();
  });
  on(element, 'focus', () => { if (!element.hasAttribute('data-pointer-focus')) showHint('keyboard'); });
  on(element, 'blur', hideHint);
  on(element, 'pointerdown', event => {
    if (event.button !== 0 || event.isPrimary === false || drag) return;
    if (event.pointerType === 'touch') { pointerOver = false; stopWave(); }
    hideHint();
    element.setAttribute('data-pointer-focus', '');
    drag = {id:event.pointerId, pointerType:event.pointerType, startX:event.clientX, startY:event.clientY, offsetX:event.clientX - x, offsetY:event.clientY - y, moved:false};
    element.setPointerCapture?.(event.pointerId);
    element.classList.add('is-dragging');
    element.focus({preventScroll:true});
    event.preventDefault();
    event.stopPropagation();
    center();
  });
  on(win, 'pointermove', event => {
    if (drag && event.pointerId === drag.id) {
      if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 5) {
        drag.moved = true;
        stopWave();
        lastTap = null;
        ignoreDoubleClickUntil = win.performance.now() + 500;
      }
      if (drag.moved) place(event.clientX - drag.offsetX, event.clientY - drag.offsetY);
    }
    else aim(event);
  }, {passive:true});
  on(win, 'pointerup', endDrag);
  on(win, 'pointercancel', endDrag);
  on(element, 'lostpointercapture', endDrag);
  on(element, 'dblclick', event => {
    event.preventDefault();
    event.stopPropagation();
    if (win.performance.now() >= ignoreDoubleClickUntil) toggleContacts();
  });
  on(element, 'click', event => {
    event.stopPropagation();
    if (event.detail === 0) toggleContacts(true);
    else blink();
  });
  on(doc, 'keydown', () => element.removeAttribute('data-pointer-focus'), true);
  on(element, 'keydown', event => {
    const delta = event.shiftKey ? 40 : 10;
    const moves = {ArrowLeft:[-delta, 0], ArrowRight:[delta, 0], ArrowUp:[0, -delta], ArrowDown:[0, delta]};
    if (event.key === 'Enter' || event.key === ' ') toggleContacts(true);
    else if (event.key === 'Escape' && hint.classList.contains('is-visible')) hideHint();
    else if (event.key === 'Home') reset();
    else if (moves[event.key]) { const [dx, dy] = moves[event.key]; place(x + dx, y + dy); remember(); }
    else return;
    event.preventDefault();
    event.stopPropagation();
  });
  // Pointer events inside the same-origin case study do not bubble to its outer page.
  for (const frame of doc.querySelectorAll('iframe[data-eye-surface]')) {
    let detach = () => {};
    function connect() {
      detach();
      const content = frame.contentDocument;
      if (!content) return;
      const track = event => {
        const rect = frame.getBoundingClientRect();
        aim({clientX:rect.left + event.clientX, clientY:rect.top + event.clientY, pointerType:event.pointerType});
      };
      const dismiss = () => contacts.close();
      content.addEventListener('pointermove', track, {passive:true});
      content.addEventListener('pointerdown', dismiss, true);
      detach = () => {
        content.removeEventListener('pointermove', track);
        content.removeEventListener('pointerdown', dismiss, true);
      };
    }
    on(frame, 'load', connect);
    connect();
    listeners.push(() => detach());
  }
  on(doc.documentElement, 'pointerleave', center);
  on(win, 'blur', visibility);
  on(win, 'focus', resumeHover);
  on(win, 'resize', measure);
  on(win.visualViewport, 'resize', measure);
  on(win.visualViewport, 'scroll', measure);
  on(doc, 'visibilitychange', visibility);
  on(motion, 'change', visibility);
  on(doc, 'portfolio:overlaychange', followDialog);
  on(win, 'pageshow', () => { measure(); visibility(); });

  element.hidden = false;
  measure();
  paint();
  scheduleBlink();
  return () => {
    disposed = true;
    stopWave();
    wave.destroy();
    hideHint();
    hint.remove();
    if (nativeTitle !== null) element.setAttribute('title', nativeTitle);
    contacts.destroy();
    endDrag();
    listeners.forEach(remove => remove());
    win.cancelAnimationFrame(raf);
    win.clearTimeout(blinkTimer);
    element.hidden = true;
  };
}
