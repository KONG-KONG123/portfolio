(() => {
  'use strict';

  const hero = document.querySelector('.prism-hero');
  if (!hero || !window.Path2D || !document.fonts) return;
  const field = hero.querySelector('.prism-field');
  const poster = field.querySelector('.prism-poster');
  let lens = field.querySelector('.prism-lens');
  const sizeButton = hero.querySelector('.prism-size');
  const sizeLabel = sizeButton.querySelector('span');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(hover: none)');
  const bgCanvas = document.createElement('canvas');
  const bgCtx = bgCanvas.getContext('2d', {alpha:false});
  const tctx = poster.getContext('2d', {alpha:false});
  if (!tctx || !bgCtx) return;
  const kongPath2D = new Path2D('M0 1H21.2V110H0ZM75.8 1H96.8L52.5 50.5L97.5 110H76.5L38 62.3V41.3ZM158.5 0.01A55.7 55.7 0 1 1 101.83 57.5H120.34A37.2 37.2 0 1 0 158.5 18.51ZM231 33L249.8 60.7V110H231ZM233 1H250.2L303.8 80.5V1H322.5V110H303.8ZM341.81 54.5A55.7 55.7 0 0 1 449.97 37H429.66A37.2 37.2 0 0 0 360.32 54.5ZM393 51H452.5V110H432V78L392.8 110H370.8L425.5 66.5H393ZM509 1H530.2V110H509ZM584.8 1H605.8L561.5 50.5L606.5 110H585.5L547 62.3V41.3ZM667.5 0.01A55.7 55.7 0 1 1 610.83 57.5H629.34A37.2 37.2 0 1 0 667.5 18.51ZM740 33L758.8 60.7V110H740ZM742 1H759.2L812.8 80.5V1H831.5V110H812.8ZM850.81 54.5A55.7 55.7 0 0 1 958.97 37H938.66A37.2 37.2 0 0 0 869.32 54.5ZM902 51H961.5V110H941V78L901.8 110H879.8L934.5 66.5H902Z');

  const sceneItems = [
    {
      id: 'seal1', kind: 'seal', style: 'titanium', core: '01',
      ring: '01 • KEYBOARDS • 3D RENDERING • ',
      sx: 0.415, sy: 0.215, rBase: 49, rot: -0.16,
      href: hero.querySelector('[data-prism-link="keyboards"]').getAttribute('href'),
      dx: 0, dy: 0, mx: 0, my: 0, scale: 1, spin: 0
    },
    {
      id: 'seal2', kind: 'seal', style: 'frosted', core: '02',
      ring: '02 • COMMERCIAL AIGC • CONCEPT • ',
      sx: 0.905, sy: 0.405, rBase: 48, rot: 0.20,
      href: hero.querySelector('[data-prism-link="aigc"]').getAttribute('href'),
      dx: 0, dy: 0, mx: 0, my: 0, scale: 1, spin: 1.4
    },
    {
      id: 'seal3', kind: 'seal', style: 'pewter', core: '03',
      ring: '03 • MOTION DIRECTION • FILM • ',
      sx: 0.02, sy: 0.815, rBase: 47, rot: 0.14,
      href: hero.querySelector('[data-prism-link="motion"]').getAttribute('href'),
      dx: 0, dy: 0, mx: 0, my: 0, scale: 1, spin: 2.8
    },
    {
      id: 'seal4', kind: 'seal', style: 'chrome', core: '✦',
      ring: 'KONGKONG • EST 2023 • 空空视觉 • ',
      sx: 0.655, sy: 0.675, rBase: 42, rot: -0.22,
      href: '#about',
      dx: 0, dy: 0, mx: 0, my: 0, scale: 1, spin: 4.1
    },
    {
      id: 'tag1', kind: 'tag', style: 'metal',
      txt: 'C4D · OCTANE · AIGC · AE',
      sx: 0.765, sy: 0.205, w: 222, h: 30, rot: 0.055,
      dx: 0, dy: 0, mx: 0, my: 0, scale: 1
    },
    {
      id: 'tag2', kind: 'tag', style: 'ivory',
      txt: '✦ 3D × AIGC · 350+ ARCHIVE FRAMES',
      sx: 0.625, sy: 0.395, w: 292, h: 34, rot: -0.062,
      dx: 0, dy: 0, mx: 0, my: 0, scale: 1
    },
    {
      id: 'tag3', kind: 'tag', style: 'obsidian',
      txt: 'ACEScg · PBR MATERIAL · 4K', bars: true,
      sx: 0.115, sy: 0.475, w: 238, h: 33, rot: -0.045,
      dx: 0, dy: 0, mx: 0, my: 0, scale: 1
    },
    {
      id: 'tag4', kind: 'tag', style: 'obsidian',
      txt: '空空视觉 · 以空为器', bars: true,
      sx: 0.855, sy: 0.795, w: 186, h: 35, rot: -0.048,
      href: '#selected',
      dx: 0, dy: 0, mx: 0, my: 0, scale: 1
    }
  ];

  let W = 0, H = 0, DPR = 1, stageX = 0, stageW = 0, portrait = false;
  let sealScale = 1, tagScale = 1, presenceX = 0;
  let logoW = 0, logoH = 0, logoTop = 0;
  let gridPitch = 0, gridInk, pointerInside = false, gridAmount = 0, gridX = 0.5, gridY = 0.5;
  const keyboardSeal = sceneItems.find(item => item.id === 'seal1');
  const motionSeal = sceneItems.find(item => item.id === 'seal3');
  let mx = 1, my = 0.53, tx = mx, ty = my, radius = 0.175, targetRadius = radius;
  const lensPositionKey = 'portfolio-prism-position-v1';
  let lensPositionChanged = false;
  let pointerId = null, hovered = null, dragged = null, resizing = false, moved = false;
  let downX = 0, downY = 0, initialX = 0, initialY = 0, initialRadius = radius;
  let frame = 0, lastTime = 0, phase = 0, fontsReady = false, visible = true, dirty = true;
  let drawGlass = null, suppressContextUntil = 0;
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
  const portraitPositions = {
    seal1:[.40,.225], seal2:[.90,.46], seal3:[.04,.86], seal4:[.64,.68],
    tag1:[.76,.205], tag2:[.64,.414], tag3:[.21,.485], tag4:[.78,.885]
  };

  try {
    const saved = JSON.parse(localStorage.getItem(lensPositionKey));
    if (Number.isFinite(saved?.x) && Number.isFinite(saved?.y)) {
      mx = tx = clamp(saved.x, 0, 1);
      my = ty = clamp(saved.y, 0, 1);
    }
  } catch { /* The lens also works when browser storage is unavailable. */ }

  function rememberLensPosition() {
    if (!lensPositionChanged) return;
    lensPositionChanged = false;
    try { localStorage.setItem(lensPositionKey, JSON.stringify({x:tx, y:ty})); } catch {}
  }

  function itemBasePos(it) {
    return {x:it.restX + it.dx, y:it.restY + it.dy};
  }

  function paintStaticBg() {
    bgCanvas.width = Math.round(W * DPR);
    bgCanvas.height = Math.round(H * DPR);
    bgCtx.setTransform(DPR, 0, 0, DPR, 0, 0);

    bgCtx.fillStyle = '#050506';
    bgCtx.fillRect(0, 0, W, H);

    bgCtx.strokeStyle = 'rgba(235,234,228,0.042)';
    bgCtx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      const x = stageX + (stageW / 8) * i;
      bgCtx.beginPath(); bgCtx.moveTo(x, H * 0.11); bgCtx.lineTo(x, H * 0.90); bgCtx.stroke();
    }
    for (let j = 1; j < 5; j++) {
      const y = H * 0.11 + ((H * 0.79) / 5) * j;
      bgCtx.beginPath(); bgCtx.moveTo(stageX, y); bgCtx.lineTo(stageX + stageW, y); bgCtx.stroke();
    }

    const drawReg = (rx, ry) => {
      bgCtx.strokeStyle = 'rgba(235,234,228,0.34)';
      bgCtx.beginPath();
      bgCtx.moveTo(rx - 6, ry); bgCtx.lineTo(rx + 6, ry);
      bgCtx.moveTo(rx, ry - 6); bgCtx.lineTo(rx, ry + 6);
      bgCtx.stroke();
    };
    drawReg(stageX, H * 0.15);
    drawReg(stageX + stageW, H * 0.15);
    drawReg(stageX, H * 0.87);
    drawReg(stageX + stageW, H * 0.87);

    const cx0 = W * 0.515, cy0 = H * 0.505;
    const R = Math.min(stageW * 0.36, H * 0.39);
    bgCtx.strokeStyle = 'rgba(235,234,228,0.13)';
    bgCtx.beginPath(); bgCtx.arc(cx0, cy0, R, 0, Math.PI * 2); bgCtx.stroke();
    bgCtx.strokeStyle = 'rgba(235,234,228,0.075)';
    bgCtx.beginPath(); bgCtx.arc(cx0, cy0, R * 0.72, 0, Math.PI * 2); bgCtx.stroke();
    bgCtx.setLineDash([4, 6]);
    bgCtx.beginPath(); bgCtx.arc(cx0, cy0, R * 0.46, 0, Math.PI * 2); bgCtx.stroke();
    bgCtx.setLineDash([]);

    for (let k = 0; k < 72; k++) {
      const a = (k / 72) * Math.PI * 2;
      const maj = k % 6 === 0;
      bgCtx.strokeStyle = maj ? 'rgba(235,234,228,0.26)' : 'rgba(235,234,228,0.09)';
      bgCtx.beginPath();
      bgCtx.moveTo(cx0 + Math.cos(a) * R, cy0 + Math.sin(a) * R);
      bgCtx.lineTo(cx0 + Math.cos(a) * (R + (maj ? 8 : 4)), cy0 + Math.sin(a) * (R + (maj ? 8 : 4)));
      bgCtx.stroke();
    }

    bgCtx.save();
    bgCtx.font = `700 ${Math.round(Math.min(stageW, H) * 0.45)}px "SimSun", "Songti SC", serif`;
    bgCtx.textAlign = 'center';
    bgCtx.textBaseline = 'middle';
    bgCtx.strokeStyle = 'rgba(235,234,228,0.068)';
    bgCtx.lineWidth = 1.1;
    bgCtx.strokeText('空', cx0, cy0 + H * 0.015);
    bgCtx.restore();

    bgCtx.font = '500 9.5px "JetBrains Mono", Consolas, monospace';
    bgCtx.fillStyle = 'rgba(235,234,228,0.32)';
    bgCtx.fillText('AXIS 00° 24\' E · 3D / AIGC / MOTION', stageX + 14, H * 0.168);
    bgCtx.textAlign = 'right';
    if (W >= 620) bgCtx.fillText('FOCAL 85MM · f/1.4 · ACEScg', stageX + stageW - 14, H * 0.168);
    bgCtx.textAlign = 'left';
  }

  // Only lines within reach of the pointer need curved segments.
  function traceGridAxis(across, along, origin, pointerAcross, pointerAlong, reach) {
    const first = (Math.floor((origin % gridPitch) * DPR) + .5) / DPR;
    for (let at = first; at < across; at += gridPitch) {
      tctx.moveTo(at, -reach);
      const delta = pointerAcross - at;
      if (gridAmount > 0 && Math.abs(delta) < reach) {
        const weight = 1 - (delta / reach) ** 2;
        const half = reach * Math.sqrt(weight);
        const bend = at + delta * .18 * weight * weight * gridAmount;
        tctx.lineTo(at, pointerAlong - half);
        tctx.bezierCurveTo(at, pointerAlong - half / 2, bend, pointerAlong - half / 2, bend, pointerAlong);
        tctx.bezierCurveTo(bend, pointerAlong + half / 2, at, pointerAlong + half / 2, at, pointerAlong + half);
      }
      tctx.lineTo(at, along + reach);
    }
  }

  function drawFineGrid() {
    const x = gridX * W, y = gridY * H;
    const reach = clamp(Math.min(W, H) * .245, 88, 270);
    tctx.beginPath();
    traceGridAxis(W, H, stageX + gridPitch / 2, x, y, reach);
    tctx.save();
    tctx.transform(0, 1, 1, 0, 0, 0);
    traceGridAxis(H, W, H * .11 + gridPitch / 2, y, x, reach);
    tctx.restore();
    tctx.lineWidth = .85;
    tctx.strokeStyle = gridInk;
    tctx.stroke();
    if (gridAmount <= 0) return;

    const light = tctx.createRadialGradient(x, y, 0, x, y, reach);
    light.addColorStop(0, 'rgba(225,226,225,.065)');
    light.addColorStop(1, 'rgba(225,226,225,0)');
    const bounds = new Path2D();
    bounds.rect(x - reach, y - reach, reach * 2, reach * 2);
    tctx.save();
    tctx.clip(bounds);
    tctx.globalAlpha = gridAmount;
    tctx.strokeStyle = light;
    tctx.stroke();
    tctx.restore();
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCircularText(ctx, str, radius, startAngle) {
    const step = (Math.PI * 2) / str.length;
    ctx.save();
    ctx.rotate(startAngle);
    for (let i = 0; i < str.length; i++) {
      ctx.save();
      ctx.rotate(i * step);
      ctx.translate(0, -radius);
      ctx.fillText(str[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSeal(ctx, it, px, py) {
    const r = it.radius;
    ctx.save();
    ctx.translate(px + it.mx, py + it.my);
    ctx.scale(it.scale, it.scale);
    ctx.rotate(it.rot);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.72)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = '#0d0e11';
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    if (it.style === 'titanium') {
      const g = ctx.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, '#f4f1ea');
      g.addColorStop(0.28, '#bab5aa');
      g.addColorStop(0.55, '#efece4');
      g.addColorStop(0.82, '#9e998e');
      g.addColorStop(1, '#e6e2d8');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.78)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (it.style === 'frosted') {
      const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, 2, 0, 0, r);
      g.addColorStop(0, 'rgba(72,76,86,0.92)');
      g.addColorStop(0.65, 'rgba(20,22,27,0.94)');
      g.addColorStop(1, 'rgba(12,13,16,0.96)');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(240,239,233,0.42)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    } else if (it.style === 'pewter') {
      const g = ctx.createLinearGradient(-r, r, r, -r);
      g.addColorStop(0, '#23211e');
      g.addColorStop(0.35, '#59544c');
      g.addColorStop(0.68, '#1e1d1b');
      g.addColorStop(1, '#615b52');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(235,228,212,0.44)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    } else {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
      g.addColorStop(0, '#30333b');
      g.addColorStop(0.75, '#0e0f13');
      g.addColorStop(1, '#090a0c');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(240,239,233,0.5)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    const fg = it.style === 'titanium' ? '#121210' : '#f2f0ea';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.87, 0, Math.PI * 2);
    ctx.strokeStyle = it.style === 'titanium' ? 'rgba(18,18,16,0.22)' : 'rgba(242,240,234,0.20)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.font = `600 ${Math.max(6.5, r * 0.135)}px "JetBrains Mono", Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawCircularText(ctx, it.ring, r * 0.70, it.spin);

    ctx.font = `italic 400 ${Math.round(r * 0.43)}px "Instrument Serif", Georgia, serif`;
    ctx.fillStyle = fg;
    ctx.fillText(it.core, 0, 1);

    ctx.restore();
  }

  function drawTag(ctx, it, px, py) {
    const s = tagScale;
    const tw = it.w * s, th = it.h * s;
    const rad = it.style === 'metal' ? th * 0.5 : 3;
    ctx.save();
    ctx.translate(px + it.mx, py + it.my);
    ctx.scale(it.scale, it.scale);
    ctx.rotate(it.rot);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.68)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    roundRectPath(ctx, -tw / 2, -th / 2, tw, th, rad);
    if (it.style === 'metal') {
      const g = ctx.createLinearGradient(-tw / 2, -th / 2, tw / 2, th / 2);
      g.addColorStop(0, '#dedbd2');
      g.addColorStop(0.5, '#f7f5ef');
      g.addColorStop(1, '#b8b4a9');
      ctx.fillStyle = g;
    } else if (it.style === 'ivory') {
      ctx.fillStyle = '#f0eee7';
    } else {
      ctx.fillStyle = '#111216';
    }
    ctx.fill();
    ctx.restore();

    roundRectPath(ctx, -tw / 2, -th / 2, tw, th, rad);
    ctx.strokeStyle = it.style === 'obsidian' ? 'rgba(236,235,229,0.34)' : '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();

    const fg = it.style === 'obsidian' ? '#ecebe5' : '#0e0e10';
    ctx.fillStyle = fg;
    ctx.font = it.id === 'tag4'
      ? `500 ${Math.round(12 * s)}px "Inter", "Microsoft YaHei", sans-serif`
      : `600 ${Math.round(10 * s)}px "JetBrains Mono", Consolas, monospace`;
    ctx.textBaseline = 'middle';

    if (it.bars) {
      const bx = -tw / 2 + 14 * s;
      ctx.fillRect(bx, -5.5 * s, 3.2 * s, 11 * s);
      ctx.fillRect(bx + 5.5 * s, -5.5 * s, 3.2 * s, 11 * s);
      ctx.textAlign = 'left';
      ctx.fillText(it.txt, bx + 16 * s, 0.5);
    } else {
      ctx.textAlign = 'center';
      ctx.fillText(it.txt, 0, 0.5);
    }
    ctx.restore();
  }

  function renderPosterScene(nowSec) {
    tctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    tctx.drawImage(bgCanvas, 0, 0, W, H);
    drawFineGrid();

    const offX = (mx - 0.5) * 18;
    const offY = (my - 0.5) * 12;

    const sbX = stageX + stageW * 0.655 + offX * 0.55;
    const sbY = H * 0.675 + offY * 0.55;
    const sbR = Math.min(stageW, H) * 0.155;
    tctx.save();
    tctx.translate(sbX, sbY);
    tctx.rotate(nowSec * 0.045 + (mx - 0.5) * 0.35);
    tctx.strokeStyle = 'rgba(240,239,233,0.19)';
    tctx.lineWidth = 0.9;
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI;
      tctx.beginPath();
      tctx.moveTo(-Math.cos(a) * sbR, -Math.sin(a) * sbR);
      tctx.lineTo(Math.cos(a) * sbR, Math.sin(a) * sbR);
      tctx.stroke();
    }
    tctx.restore();

    tctx.strokeStyle = 'rgba(235,234,228,0.09)';
    tctx.lineWidth = 1;
    tctx.beginPath();
    tctx.moveTo(stageX + stageW * 0.18 + offX * 0.3, H * 0.13);
    tctx.lineTo(stageX + stageW * 0.25 - offX * 0.3, H * 0.88);
    tctx.moveTo(stageX + stageW * 0.72 + offX * 0.3, H * 0.13);
    tctx.lineTo(stageX + stageW * 0.64 - offX * 0.3, H * 0.88);
    tctx.stroke();

    const baseSize = Math.min(stageW * 0.146, H * 0.215);
    tctx.textBaseline = 'alphabetic';
    tctx.textAlign = 'left';

    const srf = `400 ${Math.round(baseSize * 1.13)}px "Instrument Serif", Georgia, serif`;
    const srfIt = `italic 400 ${Math.round(baseSize * 1.13)}px "Instrument Serif", Georgia, serif`;
    const sns = `600 ${Math.round(baseSize * 0.85)}px "Inter", "Segoe UI", sans-serif`;

    const measureMixed = segs => segs.reduce((sum, seg) => {
      tctx.font = seg.font;
      return sum + tctx.measureText(seg.txt).width + (seg.kern || 0);
    }, 0);

    const drawMixed = (segs, startX, y) => {
      let x = startX;
      for (const seg of segs) {
        tctx.font = seg.font;
        tctx.fillStyle = seg.color || '#f2f1ec';
        tctx.fillText(seg.txt, x, y);
        x += tctx.measureText(seg.txt).width + (seg.kern || 0);
      }
    };

    const logoScale = logoW / 962;
    const logoX = stageX * 0.8 - offX * 0.45;
    const logoY = logoTop - offY * 0.35;
    tctx.save();
    tctx.translate(logoX, logoY);
    tctx.scale(logoScale, logoScale);
    tctx.fillStyle = '#f2f1ec';
    tctx.fill(kongPath2D);
    tctx.restore();
    tctx.strokeStyle = 'rgba(240,239,233,0.34)';
    tctx.lineWidth = Math.max(1.5, baseSize * 0.015);
    tctx.beginPath();
    tctx.moveTo(logoX + logoW + stageW * 0.025, logoY + logoH * 0.52);
    tctx.lineTo(logoX + stageW * 0.925, logoY + logoH * 0.52);
    tctx.stroke();

    const y2 = H * 0.602 + offY * 0.25;
    const row2Segs = [
      { txt: 'Visual ', font: srfIt, color: '#e4e1d7', kern: baseSize * 0.015 },
      { txt: 'CRAFT', font: sns, color: '#f2f1ec' }
    ];
    const row2W = measureMixed(row2Segs);
    const row2X = W - Math.max(12, stageX * 0.62) - row2W + offX * 0.55;
    drawMixed(row2Segs, row2X, y2);

    const scX0 = stageX + stageW * 0.03 + offX * 0.25;
    const scX1 = Math.min(stageX + stageW * 0.20, row2X - 28);
    if (scX1 - scX0 > 70) {
      const scY = H * 0.555;
      tctx.strokeStyle = 'rgba(235,234,228,0.20)';
      tctx.lineWidth = 1;
      tctx.beginPath(); tctx.moveTo(scX0, scY); tctx.lineTo(scX1, scY); tctx.stroke();
      for (let m = 0; m <= 12; m++) {
        const xm = scX0 + ((scX1 - scX0) * m) / 12;
        const th = m % 4 === 0 ? 6 : 3;
        tctx.beginPath(); tctx.moveTo(xm, scY - th); tctx.lineTo(xm, scY + th); tctx.stroke();
      }
      tctx.font = '500 9px "JetBrains Mono", Consolas, monospace';
      tctx.fillStyle = 'rgba(235,234,228,0.32)';
      tctx.fillText('OPTICS · 1:1', scX0, scY - 11);
    }

    const y3 = H * 0.835 + offY * -0.3;
    drawMixed([
      { txt: '& ', font: srfIt, color: 'rgba(240,239,233,0.62)', kern: baseSize * 0.01 },
      { txt: 'Presence', font: srf, color: '#f2f1ec', kern: -baseSize * 0.015 },
      { txt: '.', font: sns, color: '#f2f1ec' }
    ], presenceX - offX * 0.35, y3);

    for (const it of sceneItems) {
      const pos = itemBasePos(it);
      if (it.kind === 'tag') drawTag(tctx, it, pos.x, pos.y);
    }
    for (const it of sceneItems) {
      const pos = itemBasePos(it);
      if (it.kind === 'seal') drawSeal(tctx, it, pos.x, pos.y);
    }
  }

  // Only the lens-sized surface runs the optical shader. The larger poster
  // doubles as the texture and stays visible on devices without WebGL.
  function gpuLens(gl) {
    const vsSrc = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        v_uv.y = 1.0 - v_uv.y;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision highp float;
      varying vec2 v_uv;
      uniform sampler2D u_tex;
      uniform vec2 u_res;
      uniform vec2 u_mouse;
      uniform vec2 u_vel;
      uniform float u_radius;
      uniform float u_resizing;
      uniform vec2 u_span;

      void main() {
        vec2 uv = u_mouse + (v_uv - 0.5) * u_span;
        float aspect = u_res.x / u_res.y;

        vec2 p = uv - u_mouse;
        p.x *= aspect;
        float dist = length(p);

        float edgeSoft = 0.0045;
        float glassMask = (1.0 - smoothstep(u_radius - edgeSoft, u_radius + edgeSoft, dist));

        float normD = clamp(dist / max(u_radius, 0.001), 0.0, 1.0);
        float dome = sqrt(max(0.0, 1.0 - normD * normD));

        float fluteFreq = 340.0;
        float ribPhase = (uv.x * aspect + uv.y * 0.12) * fluteFreq;
        float rib = sin(ribPhase);
        float ribSlope = cos(ribPhase);

        float velMag = clamp(length(u_vel) * 16.0, 0.0, 1.2);
        float fluteAmt = glassMask * (0.0068 + velMag * 0.006) * (0.45 + 0.55 * dome);

        vec2 radialPull = (uv - u_mouse) * (-0.085 * dome * glassMask);
        vec2 offset = radialPull + vec2(rib * fluteAmt, 0.0);

        // Trace the rounded perimeter through clear glass. The fluted face
        // above supplies the same texture coordinates everywhere inside it.
        float bevelPx = clamp(u_radius * u_res.y * 0.03, 2.5, 6.0);
        float edgePx = (u_radius - dist) * u_res.y;
        float edgeLight = 0.0;
        if (edgePx < bevelPx && edgePx > -0.85) {
          float curve = 1.0 - smoothstep(0.0, bevelPx, edgePx);
          float coverage = smoothstep(-0.85, 0.15, edgePx);
          vec2 radial = p / max(dist, 0.00001);
          float angle = 1.3 * curve;
          vec3 normal = vec3(radial * sin(angle), cos(angle));
          vec3 ray = refract(vec3(0.0, 0.0, -1.0), normal, 1.0 / 1.49);
          offset += ray.xy / -ray.z * (1.6 * bevelPx * coverage) / u_res;
          float light = dot(radial, vec2(-0.6, -0.8));
          float glint = 0.065 + 0.65 * pow(max(light, 0.0), 3.0) + 0.30 * pow(max(-light, 0.0), 4.0);
          edgeLight = coverage * curve * curve * (glint + u_resizing * 0.25);
        }

        float disp = glassMask * (0.0007 + velMag * 0.0006) * (0.4 + 0.6 * (1.0 - dome));
        float r = texture2D(u_tex, clamp(uv + offset + vec2(disp, 0.0), 0.001, 0.999)).r;
        float g = texture2D(u_tex, clamp(uv + offset, 0.001, 0.999)).g;
        float b = texture2D(u_tex, clamp(uv + offset - vec2(disp, 0.0), 0.001, 0.999)).b;
        vec3 col = vec3(r, g, b);

        float ridgeSpec = pow(max(0.0, ribSlope), 13.0) * glassMask * 0.105;
        float innerBevel = smoothstep(u_radius * 0.72, u_radius * 0.99, dist) * glassMask;
        float dirLight = clamp((-p.x - p.y) / max(u_radius, 0.001) * 0.5 + 0.5, 0.0, 1.0);
        float glassVolume = innerBevel * (0.04 + 0.09 * dirLight) + glassMask * 0.022;

        float outerGuide = (1.0 - smoothstep(0.0, 0.0018, abs(dist - (u_radius + 0.014)))) * u_resizing * 0.28;

        col += vec3(ridgeSpec + glassVolume + outerGuide) + vec3(0.96, 0.985, 1.0) * edgeLight;
        gl_FragColor = vec4(col, 1.0);
      }
    `;
    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, vsSrc], [gl.FRAGMENT_SHADER, fsSrc]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const param of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, param, gl.CLAMP_TO_EDGE);
    for (const param of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, param, gl.LINEAR);
    const uniforms = {};
    for (const name of ['res','mouse','vel','radius','resizing','span']) {
      uniforms[name] = gl.getUniformLocation(program, 'u_' + name);
    }
    return (side, vx, vy, changed) => {
      if (changed) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, poster);
      gl.viewport(0, 0, lens.width, lens.height);
      gl.uniform2f(uniforms.res, W, H);
      gl.uniform2f(uniforms.mouse, mx, my);
      gl.uniform2f(uniforms.span, side / W, side / H);
      gl.uniform2f(uniforms.vel, vx, vy);
      gl.uniform1f(uniforms.radius, radius);
      gl.uniform1f(uniforms.resizing, resizing ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
  }

  function flatLens(ctx, snapshot, side) {
    const scale = lens.width / side;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, side, side);
    const mid = side / 2, r = radius * H;
    ctx.save();
    ctx.beginPath();
    ctx.arc(mid, mid, r, 0, Math.PI * 2);
    ctx.clip();
    const sample = r * 1.84;
    const left = (mx * W - sample / 2) * DPR, top = (my * H - sample / 2) * DPR;
    ctx.drawImage(poster, left, top, sample * DPR, sample * DPR, mid-r, mid-r, r*2, r*2);
    const rib = Math.max(5, H / 52);
    for (let x = mid-r; x < mid+r; x += rib) {
      const offset = ((x - mid + r) * .92 + rib * .24) * DPR;
      ctx.drawImage(poster, left + offset, top, rib * .48 * DPR, sample * DPR, x, mid-r, rib * .52, r * 2);
      const shine = ctx.createLinearGradient(x, 0, x + rib, 0);
      shine.addColorStop(0, 'rgba(245,245,250,.14)');
      shine.addColorStop(.25, 'rgba(245,245,250,.02)');
      shine.addColorStop(1, 'rgba(245,245,250,0)');
      ctx.fillStyle = shine;
      ctx.fillRect(x, mid-r, rib, r * 2);
    }
    const edge = ctx.createRadialGradient(mid, mid, r*.72, mid, mid, r);
    edge.addColorStop(0, 'rgba(255,255,255,.022)');
    edge.addColorStop(1, 'rgba(255,255,255,.16)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, side, side);

    // Refract the existing flutes into the same narrow edge on 2D canvases.
    const bevel = Math.min(r, clamp(r * .03, 2.5, 6));
    const buffer = snapshot.canvas;
    if (buffer.width !== lens.width || buffer.height !== lens.height) {
      buffer.width = lens.width; buffer.height = lens.height;
    }
    snapshot.globalCompositeOperation = 'copy';
    snapshot.drawImage(lens, 0, 0);
    const steps = Math.max(1, Math.ceil(bevel * scale));
    for (let i = 0; i < steps; i++) {
      const t = (i + .5) / steps;
      const angle = 1.3 * t * t * (3 - 2 * t);
      const travel = 1.6 * bevel * Math.tan(angle - Math.asin(Math.sin(angle) / 1.49));
      const outer = r - bevel + bevel * (i + 1) / steps;
      const inner = Math.max(0, outer - bevel / steps - .35 / scale);
      const sampleRadius = Math.max(.01, outer - travel);
      ctx.save();
      ctx.beginPath();
      ctx.arc(mid, mid, outer, 0, Math.PI * 2);
      ctx.moveTo(mid + inner, mid);
      ctx.arc(mid, mid, inner, 0, Math.PI * 2, true);
      ctx.clip('evenodd');
      ctx.drawImage(buffer, (mid-sampleRadius)*scale, (mid-sampleRadius)*scale,
        2*sampleRadius*scale, 2*sampleRadius*scale, mid-outer, mid-outer, 2*outer, 2*outer);
      ctx.restore();
    }
    ctx.restore();
    const glint = ctx.createLinearGradient(mid-r*.6, mid-r*.8, mid+r*.6, mid+r*.8);
    glint.addColorStop(0, resizing ? '#eef4f6' : 'rgba(242,247,249,.74)');
    glint.addColorStop(.42, 'rgba(230,237,240,.10)');
    glint.addColorStop(.65, 'rgba(230,237,240,.065)');
    glint.addColorStop(1, 'rgba(238,243,246,.37)');
    ctx.beginPath();
    ctx.arc(mid, mid, r, 0, Math.PI * 2);
    ctx.strokeStyle = glint;
    ctx.lineWidth = Math.max(1, bevel * .30);
    ctx.stroke();
  }

  function useFlatLens() {
    const next = document.createElement('canvas');
    next.className = lens.className;
    lens.replaceWith(next);
    lens = next;
    const ctx = lens.getContext('2d');
    const snapshot = document.createElement('canvas').getContext('2d');
    drawGlass = ctx && snapshot ? side => flatLens(ctx, snapshot, side) : null;
    dirty = true;
    requestPaint();
  }

  function initLens() {
    const gl = lens.getContext('webgl', {alpha:false, antialias:false, depth:false, stencil:false});
    if (gl) {
      drawGlass = gpuLens(gl);
      lens.addEventListener('webglcontextlost', useFlatLens, {once:true});
    }
    if (!drawGlass) useFlatLens();
  }

  function requestPaint() {
    if (!frame && visible && fontsReady && !document.hidden) frame = requestAnimationFrame(paint);
  }

  function sizeText() {
    sizeLabel.textContent = 'Lens Ø ' + Math.round(targetRadius * 2 * H) + 'px';
  }

  function placePosterItems(metaBottom) {
    for (const it of sceneItems) {
      const [x, y] = portrait ? portraitPositions[it.id] : [it.sx, it.sy];
      if (it.kind === 'seal') it.radius = it.rBase * sealScale;
      const inset = it.kind === 'seal' ? it.radius + 8 : 0;
      it.restX = clamp(stageX + stageW * x, inset, W - inset);
      it.restY = H * y;
      it.dx = it.dy = 0;
    }

    const top = Math.max(0, metaBottom - field.getBoundingClientRect().top) + 7;
    const room = logoTop - top - 5;
    if (room >= 36) {
      keyboardSeal.radius = Math.min(keyboardSeal.radius, room / 2);
      keyboardSeal.restY = clamp(keyboardSeal.restY, top + keyboardSeal.radius, logoTop - keyboardSeal.radius - 5);
    } else {
      // A shallow landscape viewport has more room beyond the wordmark than above it.
      keyboardSeal.radius = Math.min(keyboardSeal.radius, Math.max(18, H * .065));
      keyboardSeal.restX = W - Math.max(stageX * .58, keyboardSeal.radius + 8);
      keyboardSeal.restY = Math.max(top + keyboardSeal.radius, Math.min(keyboardSeal.restY, logoTop));
    }
    presenceX = motionSeal.restX + motionSeal.radius + 8;
  }

  function sizePoster() {
    const width = field.clientWidth, height = field.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(3200000 / (width * height)));
    if (W === width && H === height && DPR === ratio) return;
    const nextPortrait = matchMedia('(orientation: portrait)').matches;
    if (!W || nextPortrait !== portrait) {
      targetRadius = radius = nextPortrait ? Math.min(.175, width / height * .18) : .175;
    }
    W = width; H = height; DPR = ratio; portrait = nextPortrait;
    const meta = hero.querySelector('.prism-top').getBoundingClientRect();
    stageW = meta.width;
    stageX = (W - stageW) / 2;
    sealScale = clamp(stageW / (portrait ? 860 : 1280), portrait ? .42 : .84, 1.32);
    tagScale = clamp(stageW / (portrait ? 780 : 1300), portrait ? .46 : .86, 1.28);
    logoW = stageW * (portrait ? .88 : .77);
    logoH = logoW * 112 / 962;
    logoTop = H * .34 - logoH;
    placePosterItems(meta.bottom);
    poster.width = Math.round(W * DPR);
    poster.height = Math.round(H * DPR);
    tctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    gridPitch = Math.round(clamp(Math.min(W, H) * .026, 14, 27) * DPR) / DPR;
    gridInk = tctx.createRadialGradient(W * .5, H * .49, 0, W * .5, H * .49, Math.hypot(W, H) * .55);
    gridInk.addColorStop(0, 'rgba(222,224,224,.092)');
    gridInk.addColorStop(.65, 'rgba(222,224,224,.062)');
    gridInk.addColorStop(1, 'rgba(222,224,224,.028)');
    paintStaticBg();
    sizeText();
    dirty = true;
  }

  function paint(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    sizePoster();
    if (!W || !H) return;
    const dt = Math.min(.05, (now - lastTime) / 1000);
    lastTime = now;
    const step = 1 - Math.exp(-18 * dt);
    const vx = (tx - mx) * step, vy = (ty - my) * step;
    mx += vx; my += vy;
    radius += (targetRadius - radius) * step;
    if (pointerInside) { gridX = mx; gridY = my; }
    const gridDelta = (pointerInside && !motion.matches ? 1 : 0) - gridAmount;
    gridAmount += Math.abs(gridDelta) < .004 || motion.matches ? gridDelta : gridDelta * (1 - Math.exp(-10 * dt));
    let moving = Math.abs(tx - mx) + Math.abs(ty - my) + Math.abs(targetRadius - radius) > .0004 || gridDelta !== 0;
    for (const it of sceneItems) {
      const pos = itemBasePos(it);
      const dx = mx * W - pos.x, dy = my * H - pos.y;
      const distance = Math.hypot(dx, dy);
      const pull = !pointerInside || motion.matches || dragged || coarse.matches ? 0 : Math.max(0, 1 - distance / (130 * sealScale)) * (hovered === it ? .22 : .10);
      const zoom = dragged === it ? 1.11 : hovered === it ? 1.08 : 1;
      it.mx += (dx * pull - it.mx) * step;
      it.my += (dy * pull - it.my) * step;
      it.scale += (zoom - it.scale) * step;
      if (Math.abs(dx * pull - it.mx) + Math.abs(dy * pull - it.my) + Math.abs(zoom - it.scale) > .01) moving = true;
      if (hovered === it && it.kind === 'seal' && !coarse.matches && !motion.matches) {
        it.spin += dt * .95;
        moving = true;
      }
    }
    const changed = dirty || moving || Math.abs(vx) + Math.abs(vy) > .00001;
    if (changed) {
      if (!motion.matches) phase += dt;
      renderPosterScene(phase);
    }
    dirty = false;
    if (!motion.matches) {
      if (!drawGlass) initLens();
      const side = Math.ceil(2 * H * (radius + .019));
      const pixels = Math.round(side * DPR);
      if (lens.width !== pixels) {
        lens.width = lens.height = pixels;
        lens.style.width = lens.style.height = side + 'px';
      }
      lens.style.transform = 'translate(' + (mx * W - side/2) + 'px,' + (my * H - side/2) + 'px)';
      drawGlass?.(side, vx, vy, changed);
    }
    lens.hidden = motion.matches;
    sizeButton.hidden = motion.matches || !drawGlass;
    hero.classList.add('prism-live');
    if (moving && !motion.matches) requestPaint();
  }

  function hitTest(x, y) {
    // The seal layer is painted above every tag.
    for (const kind of ['seal', 'tag']) {
      for (let i = sceneItems.length - 1; i >= 0; i--) {
        const it = sceneItems[i];
        if (it.kind !== kind) continue;
        const pos = itemBasePos(it), dx = x - pos.x - it.mx, dy = y - pos.y - it.my;
        if (kind === 'seal') {
          if (Math.hypot(dx, dy) <= it.radius * it.scale) return it;
        } else {
          const c = Math.cos(it.rot), s = Math.sin(it.rot);
          if (Math.abs(dx*c + dy*s) <= it.w * tagScale * it.scale / 2 &&
              Math.abs(dy*c - dx*s) <= it.h * tagScale * it.scale / 2) return it;
        }
      }
    }
    return null;
  }

  function aim(event) {
    const rect = field.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    pointerInside = x >= 0 && x <= W && y >= 0 && y <= H;
    if (resizing) {
      targetRadius = clamp(initialRadius + ((x-downX) - (y-downY)*.6) / H * .65, .055, .46);
      sizeText();
    } else {
      if (pointerInside) {
        tx = x / W; ty = y / H;
        lensPositionChanged = true;
      }
      if (dragged) {
        moved ||= Math.hypot(x-downX, y-downY) > 5;
        dragged.dx = clamp(initialX + x-downX, -stageW * .45, stageW * .45);
        dragged.dy = clamp(initialY + y-downY, -H * .45, H * .45);
      } else hovered = hitTest(x, y);
    }
    field.style.cursor = dragged ? 'grabbing' : hovered ? 'grab' : '';
    dirty = true;
    requestPaint();
    return {x, y};
  }

  field.addEventListener('pointerdown', event => {
    if (!W || motion.matches || pointerId !== null) return;
    if (event.button !== 0 && !(event.button === 2 && event.ctrlKey)) return;
    const point = aim(event);
    downX = point.x; downY = point.y;
    if (event.button === 2) {
      event.preventDefault();
      resizing = true;
      initialRadius = targetRadius;
      sizeButton.classList.add('resizing');
    } else if (hovered) {
      dragged = hovered;
      initialX = dragged.dx; initialY = dragged.dy;
      field.style.cursor = 'grabbing';
    } else return;
    moved = false;
    pointerId = event.pointerId;
    field.setPointerCapture(pointerId);
  });
  field.addEventListener('pointermove', event => {
    if (W && !motion.matches && (pointerId === null || pointerId === event.pointerId)) aim(event);
  }, {passive:true});

  function endHover() {
    pointerInside = false;
    hovered = null;
    field.style.cursor = '';
    dirty = true;
    rememberLensPosition();
    requestPaint();
  }

  function release(event) {
    if (pointerId !== null && event.pointerId != null && event.pointerId !== pointerId) return;
    if (event.type === 'blur' || event.type === 'pointercancel' || event.pointerType === 'touch') {
      endHover();
    }
    if (pointerId === null) return;
    const link = event.type === 'pointerup' && !moved && dragged?.href;
    if (resizing) suppressContextUntil = performance.now() + 350;
    const id = pointerId;
    pointerId = null; dragged = null; resizing = false; hovered = null;
    if (field.hasPointerCapture(id)) field.releasePointerCapture(id);
    field.style.cursor = '';
    sizeButton.classList.remove('resizing');
    dirty = true;
    requestPaint();
    if (link) {
      if (link.startsWith('#')) location.hash = link;
      else hero.querySelector('a[href="' + link + '"]')?.click();
    }
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) field.addEventListener(type, release);
  window.addEventListener('blur', release);
  field.addEventListener('contextmenu', event => {
    if (resizing || event.ctrlKey || performance.now() < suppressContextUntil) event.preventDefault();
  });
  field.addEventListener('pointerleave', () => {
    if (pointerId === null && !motion.matches) endHover();
  });
  sizeButton.addEventListener('click', () => {
    const presets = [.11, .175, .28, .38];
    targetRadius = presets.find(value => value > targetRadius + .001) || presets[0];
    sizeText();
    dirty = true;
    requestPaint();
  });

  function suspendOrPaint() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (document.hidden || !visible) {
      pointerInside = false;
      gridAmount = 0;
      hovered = null;
      rememberLensPosition();
      return;
    }
    dirty = true;
    requestPaint();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      suspendOrPaint();
    }).observe(hero);
  }
  if ('ResizeObserver' in window) new ResizeObserver(requestPaint).observe(field);
  window.addEventListener('resize', requestPaint);
  window.addEventListener('pagehide', rememberLensPosition);
  window.addEventListener('pageshow', suspendOrPaint);
  document.addEventListener('visibilitychange', suspendOrPaint);
  motion.addEventListener('change', suspendOrPaint);
  Promise.allSettled([document.fonts.load('400 32px "Instrument Serif"'), document.fonts.load('italic 400 32px "Instrument Serif"')]).then(() => {
    fontsReady = true;
    requestPaint();
  });
})();
