// The SVG face spans 6..94 in a 100-unit viewBox, with 24-unit corner arcs.
export const faceHalf = .44;
export const cornerRatio = 24 / 44;
export const normalBandRatio = .32;

// Half-extent of a scaled copy of the face whose outline passes through (dx, dy).
export function extentAt(dx, dy) {
  const major = Math.max(dx, dy), minor = Math.min(dx, dy);
  const flat = 1 - cornerRatio;
  if (minor <= flat * major) return major;
  // Beyond the end of the straight side, intersect the ray with the corner arc.
  const dot = flat * (major + minor), lengthSq = major * major + minor * minor;
  const discriminant = dot * dot - (2 * flat * flat - cornerRatio * cornerRatio) * lengthSq;
  return lengthSq / (dot + Math.sqrt(Math.max(0, discriminant)));
}
