import {eyeWavePreset} from './eye-wave-preset.mjs';

const period = 1320;

export function createEyeWave(element) {
  const clip = element.querySelector('svg g[clip-path]');
  const layer = element.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'g');
  layer.setAttribute('class', 'eye-wave');
  layer.setAttribute('aria-hidden', 'true');
  const {stops, colors, ahead, behind} = eyeWavePreset;
  const contour = element.querySelector('.eye-body').getAttribute('d');
  const fold = 'M33 17C47 20 57 14 68 16C78 17 84 23 83 34C81 46 89 58 85 68C82 79 75 84 66 83C53 81 43 88 31 85C20 82 16 75 17 65C20 52 14 43 15 33C16 23 23 16 33 17Z';
  layer.innerHTML = `<defs>
    <linearGradient id="eye-crest" x1="8%" y1="80%" x2="92%" y2="18%">
      <stop stop-color="${behind}"/><stop offset=".27" stop-color="${colors[5]}"/>
      <stop offset=".49" stop-color="${colors[2]}"/><stop offset=".72" stop-color="${ahead}"/>
      <stop offset="1" stop-color="${colors[4]}"/>
    </linearGradient>
    <filter id="eye-wave-soft" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="3.4"/>
    </filter>
  </defs>
  <g class="eye-wave-front" opacity="0">
    <path d="${contour} ${fold}" fill="url(#eye-crest)" fill-rule="evenodd" filter="url(#eye-wave-soft)"/>
  </g>`;
  clip.prepend(layer); // The existing face clips the wave and the pupils paint over it.
  const front = layer.querySelector('.eye-wave-front');

  function draw(elapsed, eyeX, eyeY) {
    const phase = (elapsed % period) / period;
    const position = phase * (stops.length - 1);
    const index = Math.min(stops.length - 2, Math.floor(position));
    const progress = stops[index] + (stops[index + 1] - stops[index]) * (position - index);
    const centerX = eyeX + (50 - eyeX) * progress, centerY = eyeY + (50 - eyeY) * progress;
    const width = .22 + .78 * progress, height = .12 + .88 * progress;
    front.setAttribute('transform', `translate(${centerX} ${centerY}) scale(${width} ${height}) translate(-50 -50)`);
    const opacity = Math.min(1, phase / .075, (1 - phase) / .16);
    front.setAttribute('opacity', opacity);
  }

  return {
    period, draw,
    show:() => layer.classList.add('is-active'),
    hide:() => layer.classList.remove('is-active'),
    destroy:() => layer.remove()
  };
}
