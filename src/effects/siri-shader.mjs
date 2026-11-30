// Simplex noise by Ashima Arts. See THIRD_PARTY_NOTICES.txt.
import {cornerRatio} from './siri-outline.mjs';

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform vec2 u_res;
uniform float u_dpr;
uniform float u_time;
uniform vec2 u_eyePos;
uniform float u_sourceHalf;
uniform float u_waveHalf;
uniform float u_waveBand;
uniform float u_waveProgress;
uniform float u_opacity;
uniform float u_cornerRadius;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float squircleInnerDist(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p) - (halfSize - vec2(r));
  vec2 qPos = max(q, 0.0);
  float corner = pow(pow(qPos.x, 4.0) + pow(qPos.y, 4.0), 0.25);
  float sdf = corner + min(max(q.x, q.y), 0.0) - r;
  return -sdf;
}

float faceDistance(vec2 p, float extent) {
  float r = extent * ${cornerRatio};
  vec2 q = abs(p) - vec2(extent - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 siriPalette(float t) {
  vec3 c0 = vec3(0.22, 0.74, 0.97); // #38bdf8
  vec3 c1 = vec3(0.39, 0.40, 0.95); // #6366f1
  vec3 c2 = vec3(0.85, 0.18, 0.80); // #d92ecc
  vec3 c3 = vec3(1.00, 0.22, 0.52); // #ff3885
  vec3 c4 = vec3(0.98, 0.56, 0.22); // #fb8f38
  vec3 c5 = vec3(0.18, 0.83, 0.75); // #2dd4bf

  float s = fract(t) * 6.0;
  if (s < 1.0) return mix(c0, c1, smoothstep(0.0, 1.0, s));
  if (s < 2.0) return mix(c1, c2, smoothstep(0.0, 1.0, s - 1.0));
  if (s < 3.0) return mix(c2, c3, smoothstep(0.0, 1.0, s - 2.0));
  if (s < 4.0) return mix(c3, c4, smoothstep(0.0, 1.0, s - 3.0));
  if (s < 5.0) return mix(c4, c5, smoothstep(0.0, 1.0, s - 4.0));
  return mix(c5, c0, smoothstep(0.0, 1.0, s - 5.0));
}

void main() {
  vec2 viewSize = u_res / u_dpr;
  vec2 fragPx = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_dpr;
  vec2 halfSize = viewSize * 0.5;
  vec2 centeredPx = fragPx - halfSize;

  float edgeDist = squircleInnerDist(centeredPx, halfSize, u_cornerRadius);
  vec2 fromEye = fragPx - u_eyePos;
  float contourDist = faceDistance(fromEye, u_waveHalf);
  float waveFrontDist = contourDist + u_waveBand * .42;
  float bloomBase = clamp(min(viewSize.x, viewSize.y) * .135, 78.0, 200.0);

  // Early-out 跳过视口中心无关像素的噪声计算
  if ((edgeDist > bloomBase * 1.35 + 2.0 && abs(waveFrontDist) > 95.0) ||
      (max(abs(fromEye.x), abs(fromEye.y)) < u_sourceHalf && faceDistance(fromEye, u_sourceHalf) <= 0.0)) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 uv = centeredPx / min(viewSize.x, viewSize.y);

  float n1 = snoise(vec3(uv * 2.1, u_time * 0.42));
  float n2 = snoise(vec3(uv * 4.3 + vec2(n1 * 0.55, -n1 * 0.45), u_time * 0.72 + 11.3));
  float fluid = n1 * 0.62 + n2 * 0.38;

  float angle = atan(uv.y, uv.x) / 6.2831853 + 0.5;
  float colorPhase = angle + u_time * 0.11 + fluid * 0.28;
  vec3 fluidCol = siriPalette(colorPhase);

  // 1. 屏幕边缘高亮核心线 + 动态液体起伏内泛光
  float coreDist = abs(edgeDist - 1.2 + n2 * 0.6);
  float coreStroke = (1.0 - smoothstep(0.0, 3.2, coreDist));
  vec3 coreCol = mix(fluidCol, vec3(1.0, 0.98, 1.0), coreStroke * 0.55);

  float bloomThickness = bloomBase * (1.0 + .30 * fluid);
  float outerClip = smoothstep(-3.0, 1.5, edgeDist);
  float bloomFalloff = pow(clamp(1.0 - max(edgeDist, 0.0) / bloomThickness, 0.0, 1.0), 1.85);
  float innerGlow = bloomFalloff * outerClip;

  float edgeReveal = 1.0 - smoothstep(-125.0, 0.0, contourDist);

  float borderIntensity = (coreStroke * 1.15 + innerGlow * 0.82) * edgeReveal;
  vec3 borderRGB = (coreCol * (coreStroke * 1.15) + fluidCol * (innerGlow * 0.85)) * edgeReveal;

  // 2. 唤醒冲击波前锋三通道焦散光环
  float waveFade = smoothstep(0.0, .055, u_waveProgress) * (1.0 - smoothstep(.40, 1.0, u_waveProgress));
  float waveWidth = clamp(u_waveBand * .14, 1.6, 20.0);
  float warpedWave = (waveFrontDist + fluid * min(12.0, u_waveBand * .09)) / waveWidth;

  float caustR = exp(-pow(abs(warpedWave + .325), 2.0));
  float caustG = exp(-pow(abs(warpedWave) / .90, 2.0));
  float caustB = exp(-pow(abs(warpedWave - .325), 2.0));
  vec3 causticRGB = vec3(caustR, caustG, caustB) * mix(fluidCol, vec3(1.0), 0.38) * (waveFade * 0.52);
  float causticAlpha = max(caustR, max(caustG, caustB)) * (waveFade * 0.52);

  // 3. 预乘 Alpha 输出
  vec3 finalRGB = (borderRGB + causticRGB) * u_opacity;
  float finalAlpha = clamp((borderIntensity + causticAlpha) * u_opacity, 0.0, 1.0);

  gl_FragColor = vec4(clamp(finalRGB, 0.0, finalAlpha), finalAlpha);
}
`;

export function createEdgeRenderer(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha:true, premultipliedAlpha:true, antialias:false, depth:false, stencil:false
  });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT_SRC], [gl.FRAGMENT_SHADER, FRAG_SRC]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader); // The linked program keeps its own reference.
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const vertices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniform = name => gl.getUniformLocation(program, 'u_' + name);
  const resolution = uniform('res'), pixelRatio = uniform('dpr'), time = uniform('time');
  const origin = uniform('eyePos'), sourceHalf = uniform('sourceHalf');
  const waveHalf = uniform('waveHalf'), waveBand = uniform('waveBand');
  const progress = uniform('waveProgress'), opacity = uniform('opacity');
  gl.uniform1f(uniform('cornerRadius'), 22);
  return {
    resize(width, height, dpr) {
      const w = Math.round(width * dpr), h = Math.round(height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(resolution, w, h);
      gl.uniform1f(pixelRatio, dpr);
    },
    draw(source, extent, band, waveProgress, alpha, seconds) {
      gl.uniform2f(origin, source.x, source.y);
      gl.uniform1f(sourceHalf, source.half);
      gl.uniform1f(waveHalf, extent);
      gl.uniform1f(waveBand, band);
      gl.uniform1f(progress, waveProgress);
      gl.uniform1f(opacity, alpha);
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}
