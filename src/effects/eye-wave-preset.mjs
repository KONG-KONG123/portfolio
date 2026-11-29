import {defaultStyle, duration, PALETTES, rgbToHex, waveFront} from 'distortion-waves';

// A single crossing of Libraries.dev's center wave, in the eye SVG's viewBox.
// The build samples its travel once so the widget can play it without WebGL.
const style = {...defaultStyle('center'), palette:PALETTES.colorful, easeX1:.32, easeY1:.12, easeX2:.39, easeY2:.95};
const source = {x:40, y:44, w:20, h:12};
const stops = Array.from({length:33}, (_, i) => {
  const progress = (style.anticipation + style.travel * i / 32) / duration(style);
  return Number(waveFront(progress, source, 100, 100, style).moved.toFixed(5));
});
export const eyeWavePreset = {
  stops,
  colors:style.palette.colors.map(color => rgbToHex(color)),
  ahead:rgbToHex(style.palette.ahead),
  behind:rgbToHex(style.palette.behind)
};
