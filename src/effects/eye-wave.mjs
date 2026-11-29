import {eyeWavePreset} from './eye-wave-preset.mjs';

const travelMs = 920, holdMs = 1080, fadeMs = 220;
const tapDuration = travelMs + holdMs + fadeMs;
const degrees = 180 / Math.PI;

// Follow the rounded square, with the long axis of each reflection tangent to its edge.
function moveReflection(gradient, angle, length, depth) {
  const x = Math.cos(angle), y = Math.sin(angle);
  const radius = 40 / Math.sqrt(Math.hypot(x * x, y * y));
  const tangent = 90 + Math.atan2(y ** 3, x ** 3) * degrees;
  gradient.setAttribute('gradientTransform',
    `translate(${50 + radius * x} ${50 + radius * y}) rotate(${tangent}) scale(${length} ${depth})`);
}

export function createEyeWave(element) {
  const clip = element.querySelector('svg g[clip-path]');
  const layer = element.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'g');
  layer.setAttribute('class', 'eye-wave');
  layer.setAttribute('aria-hidden', 'true');
  const {stops, colors, ahead, behind} = eyeWavePreset;
  const contour = element.querySelector('.eye-body').getAttribute('d');
  const fold = 'M33 17C47 20 57 14 68 16C78 17 84 23 83 34C81 46 89 58 85 68C82 79 75 84 66 83C53 81 43 88 31 85C20 82 16 75 17 65C20 52 14 43 15 33C16 23 23 16 33 17Z';
  layer.innerHTML = `<defs>
    <linearGradient id="eye-crest" gradientUnits="userSpaceOnUse" x1="7" y1="50" x2="93" y2="50">
      <stop stop-color="${behind}"/><stop offset=".28" stop-color="#536eb8"/>
      <stop offset=".50" stop-color="#8050a6"/><stop offset=".74" stop-color="${colors[3]}"/>
      <stop offset="1" stop-color="${colors[4]}"/>
    </linearGradient>
    <radialGradient id="eye-wave-cool" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1">
      <stop stop-color="#e6ffff"/><stop offset=".24" stop-color="${colors[6]}" stop-opacity=".94"/>
      <stop offset=".62" stop-color="${colors[1]}" stop-opacity=".74"/>
      <stop offset="1" stop-color="${colors[5]}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="eye-wave-warm" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1">
      <stop stop-color="#fff0d4"/><stop offset=".27" stop-color="#ffceaa" stop-opacity=".96"/>
      <stop offset=".66" stop-color="${ahead}" stop-opacity=".74"/>
      <stop offset="1" stop-color="${colors[3]}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="eye-wave-colour" patternUnits="userSpaceOnUse" width="100" height="100">
      <rect width="100" height="100" fill="url(#eye-crest)"/>
      <rect width="100" height="100" fill="url(#eye-wave-cool)"/>
      <rect width="100" height="100" fill="url(#eye-wave-warm)"/>
    </pattern>
    <filter id="eye-wave-soft" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="5.8"/>
    </filter>
    <mask id="eye-wave-falloff" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100" mask-type="luminance">
      <rect width="100" height="100" fill="white"/>
      <path class="eye-wave-core" d="${fold}" fill="black" filter="url(#eye-wave-soft)"/>
    </mask>
  </defs>
  <g class="eye-wave-front" opacity="0">
    <path d="${contour}" fill="url(#eye-wave-colour)" mask="url(#eye-wave-falloff)"/>
  </g>`;
  clip.prepend(layer); // The existing face clips the wave and the pupils paint over it.
  const front = layer.querySelector('.eye-wave-front');
  const core = layer.querySelector('.eye-wave-core');
  const base = layer.querySelector('#eye-crest');
  const cool = layer.querySelector('#eye-wave-cool'), warm = layer.querySelector('#eye-wave-warm');
  let atEdge = false;

  function draw(elapsed, eyeX, eyeY, hovering) {
    const seconds = elapsed / 1000;
    if (elapsed < travelMs || !atEdge) {
      atEdge = elapsed >= travelMs;
      const position = Math.min(1, elapsed / travelMs) * (stops.length - 1);
      const index = Math.min(stops.length - 2, Math.floor(position));
      const progress = stops[index] + (stops[index + 1] - stops[index]) * (position - index);
      const centerX = 50 + (eyeX - 50) * (1 - progress), centerY = 50 + (eyeY - 50) * (1 - progress);
      const width = .22 + .78 * progress, height = .12 + .88 * progress;
      front.setAttribute('transform', `translate(${centerX} ${centerY}) scale(${width} ${height}) translate(-50 -50)`);
      const bend = 2.3 * Math.sin(progress * Math.PI);
      core.setAttribute('transform', `translate(${bend * Math.cos(seconds)} ${bend * Math.sin(seconds)})`);
    }
    // Light keeps travelling during the hold and across successive wavefronts.
    base.setAttribute('gradientTransform', `rotate(${-38 - 42 * seconds + 12 * Math.sin(seconds * .83)} 50 50)`);
    moveReflection(cool, 2.4 + seconds * .89 + .20 * Math.sin(seconds * .77), 36, 18);
    moveReflection(warm, -.95 + seconds * 1.17 + .16 * Math.sin(seconds * 1.31), 28, 15);
    const fade = Math.min(1, elapsed / 110, hovering ? 1 : (tapDuration - elapsed) / fadeMs);
    front.setAttribute('opacity', fade * fade * (3 - 2 * fade));
  }

  return {
    tapDuration, draw,
    show:() => layer.classList.add('is-active'),
    hide:() => layer.classList.remove('is-active'),
    destroy:() => layer.remove()
  };
}
