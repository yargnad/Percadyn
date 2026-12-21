// Percadyn Studio — Hardware-Accelerated WebGL2 GLSL Video Synthesizer,
// Ping-Pong FBO Feedback Engine, Multi-Layer Alpha/Blend Compositor,
// OBS-Style Smooth Scene Crossfader, and Hardware-Preferred Video Recorder.

import { audioEngine } from './audioEngine.js';

const ENGINE_INDEX = {
  ReactionLattice: 0,
  KaleidoScope: 1,
  OscilloLissajous: 2,
  SpectralTerrain: 3,
  CyberFeedback: 4,
  RaymarchOrb: 5,
  PlasmaFluid: 6
};

const BLEND_INDEX = {
  Normal: 0,
  Screen: 1,
  Add: 2,
  Multiply: 3,
  Difference: 4,
  Overlay: 5
};

const VERT_SRC = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  // Fullscreen triangle (zero VBO needed!)
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = pos;
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}
`;

// Unified 7-Engine GLSL 300 es GPU Synthesizer Shader
const SYNTH_FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform vec2 uRes;
uniform float uTime;
uniform int uEngine;
uniform float uAudioReact;
uniform float uPcaCoupling;
uniform float uFeedback;
uniform float uSymmetry;
uniform float uSpeed;
uniform float uHueShift;
uniform float uBloom;
uniform float uChromaSplit;
uniform float uGlitch;
uniform float uBass;
uniform float uMid;
uniform float uHigh;
uniform float uMaster;
uniform float uStepCol;
uniform vec2 uGridSize;
uniform sampler2D uPcaTex;
uniform sampler2D uAudioTex;
uniform sampler2D uPrevTex;

const float PI = 3.14159265359;
const float TAU = 6.28318530718;

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0/3.0, 1.0/3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise2(p);
    p = rot * p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

float sampleSpec(float u) {
  return texture(uAudioTex, vec2(clamp(u, 0.0, 1.0), 0.25)).r;
}

float sampleWave(float u) {
  return texture(uAudioTex, vec2(clamp(u, 0.0, 1.0), 0.75)).r * 2.0 - 1.0;
}

// Engine 0: Reaction Lattice (GPU cellular wave interference directly from uPcaTex)
vec3 renderReactionLattice(vec2 uv, float hueBase) {
  vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  vec2 gUv = vec2(uv.x, 1.0 - uv.y);
  vec2 cellCoord = gUv * uGridSize;
  vec2 cellFract = fract(cellCoord) - 0.5;

  // Architectural micro-grid lines
  float gridLine = smoothstep(0.47, 0.5, max(abs(cellFract.x), abs(cellFract.y)));
  vec3 col = vec3(0.035, 0.04, 0.05) + vec3(0.05) * gridLine;

  // Sweep playhead vertical beam
  float sweepU = (uStepCol + 0.5) / max(uGridSize.x, 1.0);
  float dSweep = abs(gUv.x - sweepU);
  float beam = exp(-dSweep * 24.0) * (0.28 + uMaster * 0.65 * uAudioReact);
  col += hsv2rgb(vec3(fract(hueBase + 0.04), 0.78, 0.9)) * beam;

  // Sample 3x3 neighborhood of PCA cells for glowing nodes + concentric wave interference
  vec2 baseIdx = floor(cellCoord);
  float waveSum = 0.0;
  for (int dy = -2; dy <= 2; dy++) {
    for (int dx = -2; dx <= 2; dx++) {
      vec2 idx = baseIdx + vec2(float(dx), float(dy));
      vec2 tUv = (mod(idx, uGridSize) + 0.5) / uGridSize;
      vec4 pca = texture(uPcaTex, tUv);
      vec2 delta = (cellCoord - (idx + 0.5)) / uGridSize * aspect;
      float dist = length(delta);

      if (pca.r > 0.05) {
        float vel = pca.r;
        float cHue = fract(hueBase + tUv.y * 0.28 + pca.b * 0.35);
        vec3 cCol = hsv2rgb(vec3(cHue, 0.84, 1.0));
        // Core node glow
        float rCore = (0.018 + vel * 0.022) * (1.0 + uBass * 0.55 * uAudioReact) * max(0.35, uPcaCoupling);
        float core = exp(-dist * dist / max(0.0001, rCore * rCore));
        col += cCol * core * (1.1 + uBloom * 1.1);

        // Expanding Margolus interference ripples
        float ringPhase = dist * 34.0 - uTime * 4.2 * uSpeed - vel * 6.0;
        float ring = pow(max(0.0, cos(ringPhase)), 6.0) * exp(-dist * 7.5);
        waveSum += ring * vel * uPcaCoupling;
        col += cCol * ring * 0.32 * (0.5 + uMid * 1.2 * uAudioReact);
      } else if (pca.g > 0.5 && dx == 0 && dy == 0) {
        // Reflector wall tile
        float sq = smoothstep(0.36, 0.32, max(abs(cellFract.x), abs(cellFract.y)));
        col = mix(col, vec3(0.42, 0.48, 0.56), sq * 0.75);
      }
    }
  }

  col += hsv2rgb(vec3(fract(hueBase + 0.48), 0.65, 0.9)) * waveSum * 0.16;
  return col;
}

// Engine 1: Kaleido Scope (GPU N-fold polar kaleidoscope)
vec3 renderKaleidoScope(vec2 uv, float hueBase) {
  vec2 p = (uv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  float r = length(p);
  float a = atan(p.y, p.x) + uTime * 0.28 * uSpeed;
  float folds = max(2.0, floor(uSymmetry + 0.5));
  float sector = TAU / folds;
  a = mod(a, sector);
  a = abs(a - sector * 0.5);

  vec2 kp = vec2(cos(a), sin(a)) * r;
  float spec = sampleSpec(clamp(r * 1.6, 0.0, 1.0));
  vec4 pca = texture(uPcaTex, fract(kp * 1.35 + 0.5 + vec2(uTime * 0.05 * uSpeed, 0.0)));

  float petal = sin(r * 22.0 - uTime * 3.0 * uSpeed + spec * 5.0 * uAudioReact + pca.r * 4.0 * uPcaCoupling);
  float rib = exp(-abs(kp.y) * (18.0 - spec * 9.0 * uAudioReact));
  float ring = exp(-abs(r - (0.24 + spec * 0.22 * uAudioReact)) * 32.0);
  float core = exp(-r * (7.5 - uBass * 3.5 * uAudioReact));

  float h1 = fract(hueBase + r * 0.45 + a * 0.35 + pca.b * 0.3);
  float h2 = fract(hueBase + 0.16 + spec * 0.25);
  vec3 col = vec3(0.025, 0.028, 0.035);
  col += hsv2rgb(vec3(h1, 0.82, 0.95)) * (max(0.0, petal) * 0.48 + ring * 0.9 + pca.r * 0.7 * uPcaCoupling);
  col += hsv2rgb(vec3(h2, 0.78, 1.0)) * (rib * 0.42 + core * (0.85 + uBloom * 0.6));
  return col;
}

// Engine 2: Oscillo Lissajous (GPU SDF phosphor CRT scope)
vec3 renderOscillo(vec2 uv, float hueBase) {
  vec2 p = (uv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  vec3 col = vec3(0.02, 0.03, 0.028);

  // Graticule
  vec2 g = abs(fract(uv * 8.0) - 0.5);
  float grat = smoothstep(0.485, 0.5, max(g.x, g.y));
  col += vec3(0.05, 0.09, 0.08) * grat;

  // Live stereo waveform beam across center
  float wf = sampleWave(uv.x) * (0.34 * max(0.3, uAudioReact));
  float dWave = abs((uv.y - 0.5) - wf);
  float waveGlow = exp(-dWave * (65.0 - uBloom * 32.0)) * 0.95 + exp(-dWave * 16.0) * 0.28 * uBloom;
  vec3 beamCol = hsv2rgb(vec3(fract(hueBase + 0.34), 0.78, 1.0));
  col += beamCol * waveGlow;

  // Lissajous vector curve via dense GPU loop
  float fA = max(1.0, floor(uSymmetry * 0.5 + 0.5));
  float fB = fA + 1.0 + uMid * 0.5 * uAudioReact;
  float phase = uTime * 1.15 * uSpeed;
  float minD = 99.0;
  const int STEPS = 72;
  for (int i = 0; i < STEPS; i++) {
    float t = float(i) / float(STEPS) * TAU;
    float s = sampleWave(float(i) / float(STEPS));
    float amp = 0.34 * (0.85 + uBass * 0.35 * uAudioReact + s * 0.25 * uAudioReact);
    vec2 lp = vec2(sin(fA * t + phase), sin(fB * t)) * amp;
    minD = min(minD, length(p - lp));
  }
  vec3 lissCol = hsv2rgb(vec3(fract(hueBase + 0.04), 0.88, 1.0));
  float trace = exp(-minD * (85.0 - uBloom * 40.0)) * 1.2 + exp(-minD * 18.0) * 0.35 * uBloom;
  col += lissCol * trace;
  return col;
}

// Engine 3: Spectral Terrain (GPU 3D perspective wireframe FFT landscape)
vec3 renderSpectralTerrain(vec2 uv, float hueBase) {
  float horizon = 0.58;
  vec3 skyCol = mix(
    vec3(0.025, 0.03, 0.045),
    hsv2rgb(vec3(fract(hueBase), 0.65, 0.28 + uBass * 0.25 * uAudioReact)),
    smoothstep(1.0, horizon - 0.06, uv.y)
  );

  // Upper sky PCA starfield beacons
  if (uv.y >= horizon) {
    vec2 skyUv = vec2(uv.x, (uv.y - horizon) / max(0.01, 1.0 - horizon));
    vec2 cellCoord = skyUv * uGridSize;
    vec2 cf = fract(cellCoord) - 0.5;
    vec4 pca = texture(uPcaTex, (floor(cellCoord) + 0.5) / uGridSize);
    if (pca.r > 0.05) {
      float star = exp(-dot(cf, cf) * (24.0 - uHigh * 10.0 * uAudioReact));
      skyCol += hsv2rgb(vec3(fract(hueBase + 0.08 + pca.b * 0.3), 0.85, 1.0)) * star * pca.r * (0.9 + uPcaCoupling * 0.6);
    }
    // Glowing horizon rim
    skyCol += hsv2rgb(vec3(fract(hueBase + 0.02), 0.82, 0.9)) * exp(-(uv.y - horizon) * 32.0) * (0.45 + uBass * 0.5 * uAudioReact);
    return skyCol;
  }

  // Ground perspective projection
  float depth = (horizon - uv.y) / horizon; // 0 at horizon -> 1 at bottom
  float z = 0.28 / max(depth, 0.015);
  float x = (uv.x - 0.5) * z * 1.85;
  float zScroll = z + uTime * 2.6 * uSpeed;

  float spec = sampleSpec(clamp(abs(uv.x - 0.5) * 2.0, 0.0, 1.0));
  vec4 pca = texture(uPcaTex, fract(vec2(x * 0.12 + 0.5, zScroll * 0.06)));
  float elev = (spec * 0.42 * uAudioReact + pca.r * 0.25 * uPcaCoupling + sin(x * 1.4 + zScroll * 0.8) * 0.07);

  vec2 gridP = vec2(x * 1.6, zScroll * 1.2 - elev * 2.4);
  vec2 gf = abs(fract(gridP) - 0.5);
  float wire = smoothstep(0.44, 0.495, max(gf.x, gf.y));
  float ridgeGlow = pow(clamp(elev * 1.8, 0.0, 1.0), 1.4);

  vec3 wireCol = hsv2rgb(vec3(fract(hueBase + depth * 0.22 + elev * 0.2), 0.82, 0.95));
  vec3 ground = vec3(0.02, 0.024, 0.03) + wireCol * wire * (0.28 + depth * 0.95) + wireCol * ridgeGlow * 0.22;
  // Distance fog into horizon
  return mix(skyCol, ground, smoothstep(0.0, 0.22, depth));
}

// Engine 4: Cyber Feedback (GPU ping-pong FBO recursive analog zoom/rotate tunnel)
vec3 renderCyberFeedback(vec2 uv, float hueBase) {
  vec2 p = uv - 0.5;
  float zoom = 1.015 + uBass * 0.055 * uAudioReact;
  float ang = (0.012 + uMid * 0.035 * uAudioReact) * uSpeed * sin(uTime * 0.55);
  float cs = cos(ang), sn = sin(ang);
  vec2 fbUv = mat2(cs, -sn, sn, cs) * (p / zoom) + 0.5;

  // Chromatic RGB split inside feedback loop
  float split = 0.002 + uChromaSplit * 0.009;
  vec3 prev;
  prev.r = texture(uPrevTex, fbUv + vec2(split, 0.0)).r;
  prev.g = texture(uPrevTex, fbUv).g;
  prev.b = texture(uPrevTex, fbUv - vec2(split, 0.0)).b;

  // Subtle hue drift through feedback memory
  float decay = clamp(uFeedback * 0.955, 0.2, 0.96);
  vec3 col = prev * decay;

  // Center polygonal audio-reactive aperture
  vec2 ap = p * vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  float a = atan(ap.y, ap.x) + uTime * 0.7 * uSpeed;
  float sides = max(3.0, floor(uSymmetry + 0.5));
  float sector = TAU / sides;
  float polyD = cos(floor(0.5 + a / sector) * sector - a) * length(ap);
  float rad = 0.14 + uBass * 0.14 * uAudioReact + sampleSpec(fract(a / TAU)) * 0.08 * uAudioReact;
  float edge = exp(-abs(polyD - rad) * (75.0 - uBloom * 35.0));

  vec3 apCol = hsv2rgb(vec3(fract(hueBase + uTime * 0.06 * uSpeed), 0.86, 1.0));
  col += apCol * edge * 1.15;

  // PCA orbital energy emitters
  vec4 pca = texture(uPcaTex, fract(vec2(atan(ap.y, ap.x) / TAU + 0.5 + uTime * 0.05 * uSpeed, length(ap) * 2.2)));
  if (pca.r > 0.08 && length(ap) < 0.42) {
    col += hsv2rgb(vec3(fract(hueBase + 0.32 + pca.b * 0.3), 0.85, 1.0)) * pca.r * 0.38 * uPcaCoupling;
  }
  return col;
}

// Engine 5: Raymarch Orb 3D (Real-time GPU SDF raymarched audio-reactive metaball/gyroid sculpture)
float mapOrb(vec3 p) {
  float t = uTime * 0.85 * uSpeed;
  float c = cos(t), s = sin(t);
  p.xz = mat2(c, -s, s, c) * p.xz;
  p.xy = mat2(cos(t * 0.6), -sin(t * 0.6), sin(t * 0.6), cos(t * 0.6)) * p.xy;

  float baseR = 0.82 + uBass * 0.28 * uAudioReact;
  float sphere = length(p) - baseR;
  float folds = max(2.0, uSymmetry * 0.75);
  float gyroid = dot(sin(p * (2.6 + folds * 0.25)), cos(p.yzx * (2.6 + folds * 0.25))) * 0.18;
  float disp = sin(p.x * 5.0 + t * 2.0) * cos(p.y * 5.0 - t) * (0.06 + uMid * 0.14 * uAudioReact);
  return sphere + gyroid * (0.65 + uPcaCoupling * 0.55) + disp;
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(0.004, 0.0);
  return normalize(vec3(
    mapOrb(p + e.xyy) - mapOrb(p - e.xyy),
    mapOrb(p + e.yxy) - mapOrb(p - e.yxy),
    mapOrb(p + e.yyx) - mapOrb(p - e.yyx)
  ));
}

vec3 renderRaymarchOrb(vec2 uv, float hueBase) {
  vec2 p = (uv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0) * 2.0;
  vec3 ro = vec3(0.0, 0.0, -2.55);
  vec3 rd = normalize(vec3(p, 1.55));

  float t = 0.0;
  float hit = 0.0;
  float glow = 0.0;
  for (int i = 0; i < 36; i++) {
    vec3 pos = ro + rd * t;
    float d = mapOrb(pos);
    glow += exp(-abs(d) * 7.5) * 0.032;
    if (d < 0.004) { hit = 1.0; break; }
    if (t > 6.0) break;
    t += d * 0.75;
  }

  vec3 bg = vec3(0.02, 0.025, 0.034) + hsv2rgb(vec3(fract(hueBase + 0.55), 0.65, 0.85)) * glow * (0.7 + uBloom * 0.9);
  if (hit < 0.5) return bg;

  vec3 pos = ro + rd * t;
  vec3 n = calcNormal(pos);
  vec3 lightDir = normalize(vec3(0.7, 0.8, -0.6));
  float diff = max(dot(n, lightDir), 0.0);
  float spec = pow(max(dot(reflect(-lightDir, n), -rd), 0.0), 22.0);
  float fresnel = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);

  vec4 pca = texture(uPcaTex, fract(n.xy * 0.5 + 0.5));
  float h = fract(hueBase + n.y * 0.22 + fresnel * 0.25 + pca.r * 0.18 * uPcaCoupling);
  vec3 baseCol = hsv2rgb(vec3(h, 0.78, 0.88));
  vec3 rimCol = hsv2rgb(vec3(fract(hueBase + 0.42), 0.85, 1.0));

  vec3 col = baseCol * (0.18 + diff * 0.82) + rimCol * fresnel * (0.95 + uHigh * 0.9 * uAudioReact) + vec3(1.0, 0.96, 0.9) * spec * 0.75;
  col += rimCol * glow * 0.45 * uBloom;
  return col;
}

// Engine 6: Plasma Fluid (GPU domain-warped fBM currents perturbed by PCA & FFT)
vec3 renderPlasmaFluid(vec2 uv, float hueBase) {
  vec2 p = (uv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0) * (2.4 + uSymmetry * 0.15);
  float t = uTime * 0.45 * uSpeed;

  vec4 pca = texture(uPcaTex, vec2(uv.x, 1.0 - uv.y));
  vec2 q = vec2(
    fbm(p + vec2(t * 0.7, -t * 0.4)),
    fbm(p + vec2(5.2 - t * 0.5, 1.3 + t * 0.6))
  );
  vec2 r = vec2(
    fbm(p + 3.2 * q + vec2(1.7, 9.2) + uBass * 0.9 * uAudioReact),
    fbm(p + 3.2 * q + vec2(8.3, 2.8) + pca.r * 1.2 * uPcaCoupling)
  );
  float f = fbm(p + 2.8 * r);

  float h1 = fract(hueBase + f * 0.48 + q.x * 0.22);
  float h2 = fract(hueBase + 0.35 + r.y * 0.35);
  vec3 c1 = hsv2rgb(vec3(h1, 0.82, 0.92));
  vec3 c2 = hsv2rgb(vec3(h2, 0.76, 0.98));

  vec3 col = mix(vec3(0.025, 0.028, 0.038), c1, smoothstep(0.18, 0.82, f));
  col = mix(col, c2, smoothstep(0.35, 0.92, length(r) * 0.75) * (0.55 + uMid * 0.65 * uAudioReact));
  col += hsv2rgb(vec3(fract(hueBase + 0.08), 0.9, 1.0)) * pca.r * 0.65 * uPcaCoupling;
  return col;
}

void main() {
  vec2 uv = vUv;

  // Optional beat-synced horizontal glitch tear FX
  if (uGlitch > 0.01) {
    float band = floor(uv.y * 36.0);
    float rnd = hash21(vec2(band, floor(uTime * 14.0 * uSpeed)));
    if (rnd > 1.0 - uGlitch * (0.28 + uBass * 0.35)) {
      uv.x = fract(uv.x + (rnd - 0.5) * 0.16 * uGlitch);
    }
  }

  float hueBase = fract(uHueShift / 360.0);
  vec3 col;
  if (uEngine == 0) col = renderReactionLattice(uv, hueBase);
  else if (uEngine == 1) col = renderKaleidoScope(uv, hueBase);
  else if (uEngine == 2) col = renderOscillo(uv, hueBase);
  else if (uEngine == 3) col = renderSpectralTerrain(uv, hueBase);
  else if (uEngine == 4) col = renderCyberFeedback(uv, hueBase);
  else if (uEngine == 5) col = renderRaymarchOrb(uv, hueBase);
  else col = renderPlasmaFluid(uv, hueBase);

  // Subtle temporal persistence blend for non-feedback engines when Feedback slider > 0
  if (uEngine != 4 && uFeedback > 0.05) {
    vec3 prev = texture(uPrevTex, vUv).rgb;
    col = max(col, prev * (uFeedback * 0.72));
  }

  outColor = vec4(clamp(col, 0.0, 2.0), 1.0);
}
`;

// Multi-Layer GPU Alpha/Blend Compositor Shader (Normal / Screen / Add / Multiply / Difference / Overlay)
const COMP_FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D uBaseTex;
uniform sampler2D uLayerTex;
uniform int uBlendMode;
uniform float uWeight;
uniform float uChromaSplit;

vec3 applyBlend(vec3 base, vec3 top, int mode) {
  if (mode == 1) return 1.0 - (1.0 - base) * (1.0 - top);                 // Screen
  if (mode == 2) return min(vec3(1.5), base + top);                        // Add
  if (mode == 3) return base * top;                                        // Multiply
  if (mode == 4) return abs(base - top);                                   // Difference
  if (mode == 5) {                                                         // Overlay
    vec3 lt = 2.0 * base * top;
    vec3 gt = 1.0 - 2.0 * (1.0 - base) * (1.0 - top);
    return mix(lt, gt, step(0.5, base));
  }
  return top;                                                              // Normal
}

void main() {
  vec3 base = texture(uBaseTex, vUv).rgb;
  float sp = uChromaSplit * 0.008;
  vec3 top;
  if (sp > 0.0005) {
    top.r = texture(uLayerTex, vUv + vec2(sp, 0.0)).r;
    top.g = texture(uLayerTex, vUv).g;
    top.b = texture(uLayerTex, vUv - vec2(sp, 0.0)).b;
  } else {
    top = texture(uLayerTex, vUv).rgb;
  }

  vec3 blended = applyBlend(base, top, uBlendMode);
  vec3 res = mix(base, blended, clamp(uWeight, 0.0, 1.0));
  outColor = vec4(res, 1.0);
}
`;

// Final Output Pass: Phosphor Bloom + CRT Scanlines + Vignette + Tone Mapping
const FINAL_FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D uSceneTex;
uniform vec2 uRes;
uniform float uBloom;
uniform float uScanlines;

void main() {
  vec2 texel = 1.0 / max(uRes, vec2(1.0));
  vec3 col = texture(uSceneTex, vUv).rgb;

  // Lightweight 5-tap GPU phosphor bloom
  if (uBloom > 0.02) {
    vec2 off = texel * (2.5 + uBloom * 4.0);
    vec3 b = (
      texture(uSceneTex, vUv + vec2(off.x, 0.0)).rgb +
      texture(uSceneTex, vUv - vec2(off.x, 0.0)).rgb +
      texture(uSceneTex, vUv + vec2(0.0, off.y)).rgb +
      texture(uSceneTex, vUv - vec2(0.0, off.y)).rgb
    ) * 0.25;
    vec3 bright = max(b - vec3(0.28), vec3(0.0));
    col += bright * (uBloom * 0.85);
  }

  // CRT Scanlines & Vignette
  if (uScanlines > 0.01) {
    float scan = sin(vUv.y * uRes.y * 1.15) * 0.5 + 0.5;
    col *= mix(1.0, 0.72 + 0.28 * scan, uScanlines * 0.75);
    vec2 q = vUv - 0.5;
    float vig = 1.0 - dot(q, q) * (1.25 * uScanlines);
    col *= clamp(vig, 0.25, 1.0);
  }

  // Filmic soft shoulder so additive layers never harshly clip
  col = col / (vec3(1.0) + col * 0.22);
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn('[Percadyn WebGL2] Shader compile error:', gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('[Percadyn WebGL2] Program link error:', gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function createRenderTarget(gl, w, h) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { fbo, tex, w, h };
}

class VideoSynthController {
  constructor() {
    this.recorder = null;
    this.recordedChunks = [];
    this.isRecording = false;
    this.activeCanvas = null;
    this.rendererMode = 'Detecting...';
    this.gpuName = '';
  }

  getRendererBadge() {
    return this.rendererMode;
  }

  mount(canvas, stateRef) {
    if (!canvas) return () => {};
    this.activeCanvas = canvas;

    // Attempt Hardware-Accelerated WebGL2 first!
    let gl = null;
    try {
      gl = canvas.getContext('webgl2', {
        powerPreference: 'high-performance',
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false
      });
    } catch {
      gl = null;
    }

    if (gl) {
      const synthProg = createProgram(gl, VERT_SRC, SYNTH_FRAG_SRC);
      const compProg = createProgram(gl, VERT_SRC, COMP_FRAG_SRC);
      const finalProg = createProgram(gl, VERT_SRC, FINAL_FRAG_SRC);
      if (synthProg && compProg && finalProg) {
        this.rendererMode = 'GPU WebGL2';
        try {
          const dbg = gl.getExtension('WEBGL_debug_renderer_info');
          if (dbg) this.gpuName = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '';
        } catch {}
        return this.mountWebGL2(canvas, gl, synthProg, compProg, finalProg, stateRef);
      }
    }

    // Automatic graceful Canvas2D fallback if WebGL2 is unavailable
    this.rendererMode = 'Canvas2D';
    return this.mountCanvas2DFallback(canvas, stateRef);
  }

  mountWebGL2(canvas, gl, synthProg, compProg, finalProg, stateRef) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    // Data textures: PCA grid (16x12 RGBA8) & Audio FFT/Wave (64x2 RGBA8)
    const pcaData = new Uint8Array(16 * 12 * 4);
    const pcaTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, pcaTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 16, 12, 0, gl.RGBA, gl.UNSIGNED_BYTE, pcaData);

    const audioData = new Uint8Array(64 * 2 * 4);
    const audioTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, audioTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 64, 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, audioData);

    // Uniform locations cache
    const uS = {};
    for (const k of [
      'uRes', 'uTime', 'uEngine', 'uAudioReact', 'uPcaCoupling', 'uFeedback',
      'uSymmetry', 'uSpeed', 'uHueShift', 'uBloom', 'uChromaSplit', 'uGlitch',
      'uBass', 'uMid', 'uHigh', 'uMaster', 'uStepCol', 'uGridSize',
      'uPcaTex', 'uAudioTex', 'uPrevTex'
    ]) uS[k] = gl.getUniformLocation(synthProg, k);

    const uC = {};
    for (const k of ['uBaseTex', 'uLayerTex', 'uBlendMode', 'uWeight', 'uChromaSplit']) {
      uC[k] = gl.getUniformLocation(compProg, k);
    }

    const uF = {};
    for (const k of ['uSceneTex', 'uRes', 'uBloom', 'uScanlines']) {
      uF[k] = gl.getUniformLocation(finalProg, k);
    }

    let width = 0;
    let height = 0;
    let layerRT = null;
    let compRTs = [null, null];
    let fbRTs = [null, null];
    let fbIdx = 0;

    const destroyTargets = () => {
      const del = (rt) => {
        if (!rt) return;
        gl.deleteFramebuffer(rt.fbo);
        gl.deleteTexture(rt.tex);
      };
      del(layerRT);
      del(compRTs[0]);
      del(compRTs[1]);
      del(fbRTs[0]);
      del(fbRTs[1]);
      layerRT = null;
      compRTs = [null, null];
      fbRTs = [null, null];
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.floor((rect.width || 640) * dpr));
      const h = Math.max(200, Math.floor((rect.height || 360) * dpr));
      if (w !== width || h !== height) {
        width = w;
        height = h;
        canvas.width = width;
        canvas.height = height;
        destroyTargets();
        layerRT = createRenderTarget(gl, width, height);
        compRTs = [createRenderTarget(gl, width, height), createRenderTarget(gl, width, height)];
        fbRTs = [createRenderTarget(gl, width, height), createRenderTarget(gl, width, height)];
        // Clear feedback FBOs to black
        for (const rt of [layerRT, compRTs[0], compRTs[1], fbRTs[0], fbRTs[1]]) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, rt.fbo);
          gl.clearColor(0.03, 0.035, 0.045, 1.0);
          gl.clear(gl.COLOR_BUFFER_BIT);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas);

    // Smooth OBS-style per-track scene crossfade weights
    const sceneWeights = new Map();
    let t = 0;
    let lastTs = performance.now();
    let rafId = 0;

    const uploadPcaTexture = (cells, gw, gh) => {
      pcaData.fill(0);
      const w = Math.min(16, gw || 16);
      const h = Math.min(12, gh || 12);
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const x = Math.max(0, Math.min(15, c.x | 0));
        const y = Math.max(0, Math.min(11, c.y | 0));
        const off = (y * 16 + x) * 4;
        if (c.isWall) {
          pcaData[off + 1] = 255;
        } else {
          pcaData[off + 0] = Math.min(255, Math.round((c.vel / 9.0) * 255));
          pcaData[off + 2] = Math.min(255, ((c.trackIdx || 0) * 64) % 255);
        }
        pcaData[off + 3] = 255;
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pcaTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 16, 12, gl.RGBA, gl.UNSIGNED_BYTE, pcaData);
    };

    const uploadAudioTexture = (vis) => {
      for (let i = 0; i < 64; i++) {
        const sp = Math.max(0, Math.min(255, Math.round((vis.spectrum[i] || 0) * 255)));
        const o0 = i * 4;
        audioData[o0] = sp;
        audioData[o0 + 1] = sp;
        audioData[o0 + 2] = sp;
        audioData[o0 + 3] = 255;

        const wf = Math.max(0, Math.min(255, Math.round(((vis.waveform[i * 2] || 0) * 0.5 + 0.5) * 255)));
        const o1 = (64 + i) * 4;
        audioData[o1] = wf;
        audioData[o1 + 1] = wf;
        audioData[o1 + 2] = wf;
        audioData[o1 + 3] = 255;
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, audioTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 64, 2, gl.RGBA, gl.UNSIGNED_BYTE, audioData);
    };

    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const st = stateRef.current;

      if (st && layerRT) {
        t += dt * (st.isPlaying ? (st.bpm / 118.0) : 0.45);
        const vis = audioEngine.getVisualData();
        uploadPcaTexture(st.cells || [], st.gridWidth || 16, st.gridHeight || 12);
        uploadAudioTexture(vis);

        const layers = st.layers && st.layers.length > 0 ? st.layers : [];
        const xf = Math.max(0, Math.min(1, st.crossfader ?? 0.5));
        const compositeAll = !!st.compositeAll;
        const activeSceneId = st.activeSceneTrackId || '';
        const transSec = Math.max(0.15, st.transitionSec || 1.4);
        const lerpRate = Math.min(1.0, dt / transSec * 3.0);

        // Compute target weight per video track (OBS smooth crossfade OR multi-layer A/B composite)
        const activeLayers = [];
        for (let i = 0; i < layers.length; i++) {
          const lyr = layers[i];
          let targetW = 0.0;
          if (!lyr.muted) {
            if (st.sceneMode) {
              // OBS Scene Switcher smooth transition: target 1.0 for active scene, 0.0 for others
              targetW = lyr.trackId === activeSceneId ? lyr.opacity : 0.0;
            } else if (compositeAll) {
              // Multi-layer compositor with A/B VJ Crossfader
              if (lyr.bus === 'A') targetW = lyr.opacity * Math.cos(xf * Math.PI * 0.5);
              else if (lyr.bus === 'B') targetW = lyr.opacity * Math.sin(xf * Math.PI * 0.5);
              else targetW = lyr.opacity; // Overlay bus always stays full opacity
            } else {
              // Single focused track preview
              targetW = lyr.trackId === st.focusedTrackId ? lyr.opacity : 0.0;
            }
          }
          const prevW = sceneWeights.has(lyr.trackId) ? sceneWeights.get(lyr.trackId) : targetW;
          const nextW = prevW + (targetW - prevW) * (st.sceneMode ? lerpRate : Math.min(1, dt * 12.0));
          sceneWeights.set(lyr.trackId, nextW);
          if (nextW > 0.008) {
            activeLayers.push({ lyr, weight: nextW });
          }
        }

        // Clear base composition buffer
        let compRead = 0;
        let compWrite = 1;
        gl.viewport(0, 0, width, height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, compRTs[compRead].fbo);
        gl.clearColor(0.03, 0.035, 0.045, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        const prevFb = fbRTs[fbIdx];
        const nextFb = fbRTs[1 - fbIdx];

        let maxBloom = st.masterBloom ?? 0.35;
        let maxScan = st.masterScanlines ?? 0.15;

        // Render each active GPU layer and composite with its BlendMode + ChromaSplit
        for (let i = 0; i < activeLayers.length; i++) {
          const { lyr, weight } = activeLayers[i];
          maxBloom = Math.max(maxBloom, lyr.bloom * weight);
          maxScan = Math.max(maxScan, lyr.scanlines * weight);

          // Pass 1: Render engine shader into layerRT
          gl.bindFramebuffer(gl.FRAMEBUFFER, layerRT.fbo);
          gl.useProgram(synthProg);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, pcaTex);
          gl.uniform1i(uS.uPcaTex, 0);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, audioTex);
          gl.uniform1i(uS.uAudioTex, 1);
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D, prevFb.tex);
          gl.uniform1i(uS.uPrevTex, 2);

          gl.uniform2f(uS.uRes, width, height);
          gl.uniform1f(uS.uTime, t);
          gl.uniform1i(uS.uEngine, ENGINE_INDEX[lyr.engine] ?? 0);
          gl.uniform1f(uS.uAudioReact, lyr.audioReactivity);
          gl.uniform1f(uS.uPcaCoupling, lyr.pcaCoupling);
          gl.uniform1f(uS.uFeedback, lyr.feedback);
          gl.uniform1f(uS.uSymmetry, lyr.symmetry);
          gl.uniform1f(uS.uSpeed, lyr.speed);
          gl.uniform1f(uS.uHueShift, lyr.hueShift);
          gl.uniform1f(uS.uBloom, lyr.bloom);
          gl.uniform1f(uS.uChromaSplit, lyr.chromaSplit || 0.0);
          gl.uniform1f(uS.uGlitch, lyr.glitch || 0.0);
          gl.uniform1f(uS.uBass, vis.bass);
          gl.uniform1f(uS.uMid, vis.mid);
          gl.uniform1f(uS.uHigh, vis.high);
          gl.uniform1f(uS.uMaster, vis.master);
          gl.uniform1f(uS.uStepCol, st.stepCol ?? 0);
          gl.uniform2f(uS.uGridSize, st.gridWidth || 16, st.gridHeight || 12);
          gl.drawArrays(gl.TRIANGLES, 0, 3);

          // Pass 2: Composite layerRT onto compRTs[compRead] -> compRTs[compWrite]
          gl.bindFramebuffer(gl.FRAMEBUFFER, compRTs[compWrite].fbo);
          gl.useProgram(compProg);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, compRTs[compRead].tex);
          gl.uniform1i(uC.uBaseTex, 0);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, layerRT.tex);
          gl.uniform1i(uC.uLayerTex, 1);
          // First active layer always blends cleanly over black with Normal or Add
          const modeIdx = i === 0 && (lyr.blendMode === 'Multiply') ? 0 : (BLEND_INDEX[lyr.blendMode] ?? 0);
          gl.uniform1i(uC.uBlendMode, modeIdx);
          gl.uniform1f(uC.uWeight, weight);
          gl.uniform1f(uC.uChromaSplit, lyr.chromaSplit || 0.0);
          gl.drawArrays(gl.TRIANGLES, 0, 3);

          const tmp = compRead;
          compRead = compWrite;
          compWrite = tmp;
        }

        // Copy raw composite into nextFb for next frame's GPU feedback loop
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, compRTs[compRead].fbo);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, nextFb.fbo);
        gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        fbIdx = 1 - fbIdx;

        // Pass 3: Final post-process (Phosphor Bloom + CRT Scanlines) to default screen framebuffer
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.useProgram(finalProg);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, compRTs[compRead].tex);
        gl.uniform1i(uF.uSceneTex, 0);
        gl.uniform2f(uF.uRes, width, height);
        gl.uniform1f(uF.uBloom, maxBloom);
        gl.uniform1f(uF.uScanlines, maxScan);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      destroyTargets();
      gl.deleteTexture(pcaTex);
      gl.deleteTexture(audioTex);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(synthProg);
      gl.deleteProgram(compProg);
      gl.deleteProgram(finalProg);
      if (this.activeCanvas === canvas) this.activeCanvas = null;
    };
  }

  // Graceful Canvas2D Fallback for environments without WebGL2
  mountCanvas2DFallback(canvas, stateRef) {
    const ctx = canvas.getContext('2d', { alpha: false });
    let width = 640;
    let height = 360;
    let rafId = 0;
    let t = 0;
    let lastTs = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width || 640));
      height = Math.max(200, Math.floor(rect.height || 360));
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas);

    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const st = stateRef.current;
      if (st && ctx) {
        t += dt * (st.isPlaying ? (st.bpm / 118.0) : 0.45);
        const vis = audioEngine.getVisualData();
        ctx.fillStyle = 'rgba(11, 12, 15, 0.22)';
        ctx.fillRect(0, 0, width, height);
        const cells = st.cells || [];
        const gw = st.gridWidth || 16;
        const gh = st.gridHeight || 12;
        for (let i = 0; i < cells.length; i++) {
          const c = cells[i];
          if (c.isWall) continue;
          const x = ((c.x + 0.5) / gw) * width;
          const y = ((c.y + 0.5) / gh) * height;
          ctx.fillStyle = `hsla(${(32 + (c.y / gh) * 140 + t * 20) % 360}, 82%, 62%, 0.85)`;
          ctx.beginPath();
          ctx.arc(x, y, 6 + c.vel * 1.4 + vis.bass * 16, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(frame);
    };
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      if (this.activeCanvas === canvas) this.activeCanvas = null;
    };
  }

  startRecording() {
    if (this.isRecording) return { ok: true, message: 'Already recording video.' };
    if (!this.activeCanvas || typeof this.activeCanvas.captureStream !== 'function') {
      return { ok: false, message: 'Video canvas captureStream is unavailable in this browser.' };
    }
    if (typeof MediaRecorder === 'undefined') {
      return { ok: false, message: 'MediaRecorder API is unavailable in this browser.' };
    }

    try {
      audioEngine.ensureContext();
      const videoStream = this.activeCanvas.captureStream(60);
      const tracks = [...videoStream.getVideoTracks()];
      const audioStream = audioEngine.getMasterAudioStream();
      if (audioStream) {
        tracks.push(...audioStream.getAudioTracks());
      }
      const combined = new MediaStream(tracks);

      // Prefer Hardware-Accelerated H.264/MP4 encoders first (Qualcomm/NVENC/QuickSync/VideoToolbox), then VP9/VP8 WebM
      const candidates = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4;codecs=avc1',
        'video/webm;codecs=h264,opus',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
        'video/mp4'
      ];
      let mimeType = '';
      for (const c of candidates) {
        if (MediaRecorder.isTypeSupported(c)) {
          mimeType = c;
          break;
        }
      }

      this.recordedChunks = [];
      this.recorder = mimeType
        ? new MediaRecorder(combined, { mimeType, videoBitsPerSecond: 8000000 })
        : new MediaRecorder(combined);

      this.recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) this.recordedChunks.push(ev.data);
      };
      this.recorder.onstop = () => {
        const blobType = mimeType || 'video/webm';
        const ext = blobType.includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(this.recordedChunks, { type: blobType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `percadyn-visual-${Date.now()}.${ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        this.recordedChunks = [];
      };

      this.recorder.start(250);
      this.isRecording = true;
      const fmtLabel = mimeType.includes('mp4') || mimeType.includes('avc1') ? 'HW MP4/H.264' : (mimeType.includes('h264') ? 'HW H.264 WebM' : 'WebM');
      return {
        ok: true,
        message: audioStream
          ? `Recording 60fps ${this.rendererMode} + Master Audio (${fmtLabel})...`
          : `Recording 60fps ${this.rendererMode} (${fmtLabel})...`
      };
    } catch (err) {
      return { ok: false, message: `Video capture failed: ${err.message || err}` };
    }
  }

  stopRecording() {
    if (!this.isRecording || !this.recorder) return false;
    this.isRecording = false;
    try {
      this.recorder.stop();
    } catch {}
    this.recorder = null;
    return true;
  }

  toggleFullscreen(containerEl) {
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (containerEl && containerEl.requestFullscreen) {
        containerEl.requestFullscreen().catch(() => {});
      }
    } catch {}
  }
}

export const videoSynth = new VideoSynthController();
