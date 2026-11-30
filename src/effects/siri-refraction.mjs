import {cornerRatio, normalBandRatio} from './siri-outline.mjs';

function createRippleNormalDataURL(document) {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  const half = size * 0.5;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + .5 - half) / half;
      const dy = (y + .5 - half) / half;
      // Straight sides displace along their own normals. The four arcs turn
      // continuously around their local corner centers.
      const qx = Math.abs(dx) - (1 - cornerRatio), qy = Math.abs(dy) - (1 - cornerRatio);
      const nx = Math.max(0, qx), ny = Math.max(0, qy), length = Math.hypot(nx, ny);
      const depth = cornerRatio - length;
      const idx = (y * size + x) * 4;
      let slope = 0;
      if (depth > 0 && depth < normalBandRatio) {
        const t = 1 - depth / normalBandRatio;
        slope = 127 * Math.sin(t * Math.PI * 2) * Math.sin(t * Math.PI) / length;
      }
      data[idx] = Math.round(128 + Math.sign(dx) * nx * slope);
      data[idx + 1] = Math.round(128 + Math.sign(dy) * ny * slope);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

function filterDefinitions(normalMapURL) {
  return `<svg class="siri-refract-svg-defs" aria-hidden="true" focusable="false">
  <defs>
    <filter id="siriDomRefract" x="0" y="0" width="100%" height="100%"
            filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse"
            color-interpolation-filters="sRGB">
      <feFlood flood-color="#808080" flood-opacity="1" result="neutral"/>
      <feImage id="siriWavePatch" href="${normalMapURL}" x="0" y="0" width="100" height="100"
               preserveAspectRatio="none" result="wavePatch"/>
      <feComposite in="wavePatch" in2="neutral" operator="over" result="dispMap"/>

      <feDisplacementMap id="siriDispR" in="SourceGraphic" in2="dispMap"
                         scale="0" xChannelSelector="R" yChannelSelector="G" result="rawR"/>
      <feColorMatrix in="rawR" type="matrix"
                     values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="chR"/>

      <feDisplacementMap id="siriDispG" in="SourceGraphic" in2="dispMap"
                         scale="0" xChannelSelector="R" yChannelSelector="G" result="rawG"/>
      <feColorMatrix in="rawG" type="matrix"
                     values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="chG"/>

      <feDisplacementMap id="siriDispB" in="SourceGraphic" in2="dispMap"
                         scale="0" xChannelSelector="R" yChannelSelector="G" result="rawB"/>
      <feColorMatrix in="rawB" type="matrix"
                     values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="chB"/>

      <feBlend in="chR" in2="chG" mode="screen" result="chRG"/>
      <feBlend in="chRG" in2="chB" mode="screen" result="refracted"/>
    </filter>
  </defs>
</svg>`;
}

export function createRefraction(root, backdrop, win) {
  const agent = win.navigator.userAgent;
  // WebKit accepts url() in CSS but does not displace the sampled backdrop.
  const webkit = /AppleWebKit/.test(agent) && (!/(?:Chrome|Chromium)\//.test(agent) || /iP(?:ad|hone|od)/.test(agent));
  let filter, patch, channels;
  const normalMap = !webkit && win.CSS?.supports('backdrop-filter', 'url("#siriDomRefract")')
    && createRippleNormalDataURL(root.ownerDocument);
  if (normalMap) {
    root.insertAdjacentHTML('afterbegin', filterDefinitions(normalMap));
    filter = root.querySelector('#siriDomRefract');
    patch = filter.querySelector('feImage');
    channels = [...filter.querySelectorAll('feDisplacementMap')];
    // A fragment in the external stylesheet would refer to the CSS file.
    backdrop.style.backdropFilter = 'url("#siriDomRefract")';
  } else {
    backdrop.classList.add('siri-frost');
  }
  return {
    resize(width, height) {
      filter?.setAttribute('width', width);
      filter?.setAttribute('height', height);
    },
    clear() { backdrop.style.display = 'none'; },
    draw({x, y}, extent, band, progress, opacity) {
      if (progress <= .005 || progress >= .985 || opacity <= .02) {
        if (backdrop.style.display !== 'none') backdrop.style.display = 'none';
        return;
      }
      const css = backdrop.style;
      css.display = 'block';
      css.setProperty('--eye-x', x + 'px');
      css.setProperty('--eye-y', y + 'px');
      css.setProperty('--wave-half', extent + 'px');
      css.setProperty('--wave-corner', (extent * cornerRatio) + 'px');
      css.setProperty('--wave-band', band + 'px');
      if (patch) {
        patch.setAttribute('x', x - extent);
        patch.setAttribute('y', y - extent);
        patch.setAttribute('width', 2 * extent);
        patch.setAttribute('height', 2 * extent);
        const strength = 34 * Math.sin(Math.PI * progress) * opacity;
        channels[0].setAttribute('scale', strength * 1.18);
        channels[1].setAttribute('scale', strength);
        channels[2].setAttribute('scale', strength * .82);
      } else {
        css.opacity = Math.sin(Math.PI * progress) * opacity;
      }
    }
  };
}
