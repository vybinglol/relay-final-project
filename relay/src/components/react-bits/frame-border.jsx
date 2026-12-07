"use client";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useSyncExternalStore
} from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";
const MAX_PULSES = 8;
const MAX_IDLE = 6;
const INTRO_TIME = 2.6;
const FLOW_RATE = 34;
const DEFAULT_COLORS = ["#5227FF", "#FF9FFC"];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const finite = (value, fallback) => typeof value === "number" && Number.isFinite(value) ? value : fallback;
const smooth = (edge0, edge1, value) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOut = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const wrap = (value) => (value % 1 + 1) % 1;
const scratchColor = new THREE.Color();
const isClear = (value) => {
  const text = typeof value === "string" ? value.trim().toLowerCase() : "";
  return !text || text === "transparent" || text === "none" || text === "auto";
};
const toLinear = (c) => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
const toSrgb = (c) => {
  const v = clamp(c, 0, 1);
  return v <= 31308e-7 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
};
const fromOklab = ([L, A, B]) => {
  const l = Math.pow(L + 0.3963377774 * A + 0.2158037573 * B, 3);
  const m = Math.pow(L - 0.1055613458 * A - 0.0638541728 * B, 3);
  const s = Math.pow(L - 0.0894841775 * A - 1.291485548 * B, 3);
  return [
    toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
  ];
};
const parseColor = (value) => {
  if (typeof value !== "string" || isClear(value)) return null;
  const text = value.trim().toLowerCase();
  const fn = /^([a-z]+)\(([^)]*)\)$/.exec(text);
  if (fn) {
    const parts = fn[2].split(/[\s,/]+/).filter(Boolean);
    const read = (index, scale) => {
      const part = parts[index] ?? "0";
      const number = Number.parseFloat(part);
      if (!Number.isFinite(number)) return 0;
      return part.endsWith("%") ? number / 100 * scale : number;
    };
    const alphaIndex = fn[1] === "color" ? 4 : 3;
    if (parts.length > alphaIndex && read(alphaIndex, 1) < 0.05) return null;
    if (fn[1] === "rgb" || fn[1] === "rgba")
      return [
        clamp(read(0, 255) / 255, 0, 1),
        clamp(read(1, 255) / 255, 0, 1),
        clamp(read(2, 255) / 255, 0, 1)
      ];
    if (fn[1] === "oklch") {
      const hue = read(2, 360) * Math.PI / 180;
      const chroma = read(1, 0.4);
      return fromOklab([read(0, 1), chroma * Math.cos(hue), chroma * Math.sin(hue)]);
    }
    if (fn[1] === "oklab") return fromOklab([read(0, 1), read(1, 0.4), read(2, 0.4)]);
    if (fn[1] === "color" && parts[0] === "srgb")
      return [clamp(read(1, 1), 0, 1), clamp(read(2, 1), 0, 1), clamp(read(3, 1), 0, 1)];
  }
  try {
    scratchColor.setRGB(-1, -1, -1, THREE.NoColorSpace);
    scratchColor.setStyle(text, THREE.NoColorSpace);
  } catch {
    return null;
  }
  if (scratchColor.r < 0) return null;
  return [scratchColor.r, scratchColor.g, scratchColor.b];
};
const toOklab = ([r, g, b]) => {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ];
};
const toLch = ([l, a, b]) => [l, Math.hypot(a, b), Math.atan2(b, a)];
const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const subscribeToMotion = (notify) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const readMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const along = (x, y, path) => {
  const { hx, hy, bend } = path;
  const quarter = Math.PI / 2;
  const arc = quarter * bend;
  const qx = Math.abs(x) - hx;
  const qy = Math.abs(y) - hy;
  if (qx > 0 && qy > 0) {
    const a = Math.atan2(qy, qx);
    if (x >= 0 && y >= 0) return 2 * hx + (quarter - a) * bend;
    if (x >= 0) return 2 * hx + arc + 2 * hy + a * bend;
    if (y < 0) return 4 * hx + 2 * arc + 2 * hy + (quarter - a) * bend;
    return 4 * hx + 3 * arc + 4 * hy + a * bend;
  }
  if (qy >= qx) return y >= 0 ? x + hx : 3 * hx + 2 * arc + 2 * hy - x;
  return x >= 0 ? 2 * hx + arc + hy - y : 4 * hx + 3 * arc + 3 * hy + y;
};
const vertexShader = `
in vec3 position;
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;
const fragmentShader = `
precision highp float;
precision highp int;

uniform vec2 uSize;
uniform float uDpr;
uniform vec2 uHalf;
uniform float uRadius;
uniform vec4 uPath;
uniform float uLine;
uniform float uOuter;
uniform float uGlow;
uniform float uReach;
uniform float uNoise;
uniform float uCells;
uniform float uGrains;
uniform float uOctaves;
uniform vec4 uDrift;
uniform float uPhase;
uniform vec3 uLchA;
uniform vec3 uLchB;
uniform vec3 uBack;
uniform float uInk;
uniform float uExposure;
uniform float uIntensity;
uniform float uOpacity;
uniform float uGrain;
uniform float uSeed;
uniform float uLift;
uniform vec4 uIntro;
uniform vec4 uPulses[${MAX_PULSES}];
uniform vec2 uIdle[${MAX_IDLE}];
out vec4 fragColor;

const float TAU = 6.28318530718;
const float QUARTER = 1.57079632679;

float lattice(ivec2 c) {
  uvec2 q = uvec2(c) * uvec2(1597334673u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334673u;
  return float(n) * (TAU / 4294967296.0);
}

float ribbon(vec2 p, int period) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  ivec2 c = ivec2(i);
  int x0 = (c.x + period * 64) % period;
  int x1 = (x0 + 1) % period;
  float a = lattice(ivec2(x0, c.y));
  float b = lattice(ivec2(x1, c.y));
  float e = lattice(ivec2(x0, c.y + 1));
  float g = lattice(ivec2(x1, c.y + 1));
  float va = dot(vec2(cos(a), sin(a)), f);
  float vb = dot(vec2(cos(b), sin(b)), f - vec2(1.0, 0.0));
  float ve = dot(vec2(cos(e), sin(e)), f - vec2(0.0, 1.0));
  float vg = dot(vec2(cos(g), sin(g)), f - vec2(1.0, 1.0));
  return mix(mix(va, vb, w.x), mix(ve, vg, w.x), w.y) * 1.414;
}

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float along(vec2 p) {
  vec2 h = uPath.xy;
  float r = uPath.z;
  float arc = QUARTER * r;
  vec2 q = abs(p) - h;
  if (q.x > 0.0 && q.y > 0.0) {
    float a = atan(q.y, q.x);
    if (p.x >= 0.0 && p.y >= 0.0) return 2.0 * h.x + (QUARTER - a) * r;
    if (p.x >= 0.0) return 2.0 * h.x + arc + 2.0 * h.y + a * r;
    if (p.y < 0.0) return 4.0 * h.x + 2.0 * arc + 2.0 * h.y + (QUARTER - a) * r;
    return 4.0 * h.x + 3.0 * arc + 4.0 * h.y + a * r;
  }
  if (q.y >= q.x) return p.y >= 0.0 ? p.x + h.x : 3.0 * h.x + 2.0 * arc + 2.0 * h.y - p.x;
  return p.x >= 0.0 ? 2.0 * h.x + arc + h.y - p.y : 4.0 * h.x + 3.0 * arc + 3.0 * h.y + p.y;
}

float profile(float x, float reach) {
  float t = max(x, 0.0);
  float shape = 0.4 * exp(-t / (0.07 * reach)) + 0.6 * exp(-t / (0.28 * reach));
  return shape * (1.0 - smoothstep(0.35 * reach, reach, t));
}

vec3 fromLch(vec3 lch) {
  vec3 lab = vec3(lch.x, lch.y * cos(lch.z), lch.y * sin(lch.z));
  vec3 lms = mat3(1.0, 1.0, 1.0, 0.3963377774, -0.1055613458, -0.0894841775, 0.2158037573, -0.0638541728, -1.291485548) * lab;
  lms = lms * lms * lms;
  return max(mat3(4.0767416621, -1.2684380046, -0.0041960863, -3.3077115913, 2.6097574011, -0.7034186147, 0.2309699292, -0.3413193965, 1.707614701) * lms, 0.0);
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 p = gl_FragCoord.xy / uDpr - 0.5 * uSize;
  float fw = 1.0 / uDpr;
  float d = roundBox(p, uHalf, uRadius);
  float hw = 0.5 * uLine;
  if (-d - hw > uReach * 1.75 + 2.0) {
    fragColor = vec4(0.0);
    return;
  }

  float perimeter = uPath.w;
  float halfP = 0.5 * perimeter;
  float s = along(p);
  int cells = int(uCells + 0.5);
  float n = ribbon(vec2((s - uDrift.x) / perimeter * uCells, uDrift.z), cells);
  float weight = 1.0;
  if (uOctaves > 1.5) {
    float u2 = (s - uDrift.y) / perimeter * uCells * 2.0 + 3.0;
    n += 0.45 * ribbon(vec2(u2, uDrift.z * 1.7 + 11.0), cells * 2);
    weight += 0.45;
  }
  if (uOctaves > 2.5) {
    float u3 = (s - uDrift.y) / perimeter * uCells * 4.0 + 7.0;
    n += 0.2 * ribbon(vec2(u3, uDrift.z * 2.3 + 23.0), cells * 4);
    weight += 0.2;
  }
  n /= weight;
  float v = smoothstep(-0.55, 0.55, n) * 2.0 - 1.0;

  int grains = int(uGrains + 0.5);
  float depth = max(-roundBox(p, uHalf, uPath.z), 0.0);
  vec2 tp = vec2(s - uDrift.w, depth * 2.4) / perimeter * uGrains + vec2(0.0, uDrift.z * 0.8);
  float warp = ribbon(tp + vec2(0.0, 17.0), grains);
  float tex = ribbon(tp + vec2(0.6 * warp, 0.35 * warp), grains);

  float startDist = abs(mod(s - uIntro.x * perimeter + halfP, perimeter) - halfP);
  float drawn = 1.0 - smoothstep(uIntro.y - 4.0, uIntro.y + 4.0, startDist);
  float reveal = 1.0 - smoothstep(uIntro.z - 0.6 * halfP, uIntro.z, startDist);

  float swell = 0.0;
  float idleW = 0.022 * perimeter;
  for (int i = 0; i < ${MAX_IDLE}; i++) {
    vec2 bump = uIdle[i];
    if (bump.y <= 0.0) continue;
    float dist = abs(mod(s - bump.x * perimeter + halfP, perimeter) - halfP);
    swell += bump.y * exp(-dist * dist / (2.0 * idleW * idleW)) * (1.0 - smoothstep(2.0 * idleW, 3.0 * idleW, dist));
  }
  swell = min(swell, 1.5) * reveal;

  float inner = max(-d - hw, 0.0);
  float lineAmp = 1.0 + uNoise * 0.4 * v;
  float glowAmp = max(1.0 + uNoise * v, 0.0);
  float texture = max(1.0 + uNoise * tex * (0.45 + 0.55 * smoothstep(0.0, 0.4 * uReach, inner)), 0.0);
  float reach = uReach * (1.0 + uNoise * 0.25 * v) * (1.0 + uNoise * 0.15 * tex) * (1.0 + 0.2 * min(swell, 1.0));

  float width = max(uLine, fw);
  float line = clamp((0.5 * width - abs(d)) / fw + 0.5, 0.0, 1.0) * (uLine / width);
  float off = max(abs(d) - hw, 0.0);
  float spread = 1.5 + 1.2 * uLine;
  float halo = exp(-off / spread) * (1.0 - smoothstep(4.0 * spread, 10.0 * spread, off)) * min(uLine, 1.0);
  if (d > 0.0) halo *= 1.0 - smoothstep(0.0, max(uOuter, 0.001), off);

  vec2 edge = uHalf - hw - abs(p);
  float fx = profile(edge.x, reach);
  float fy = profile(edge.y, reach);
  float body = fx + fy - fx * fy;
  float tx = profile(edge.x, reach * 0.32);
  float ty = profile(edge.y, reach * 0.32);
  float tight = tx + ty - tx * ty;
  float inside = clamp(-d / fw + 0.5, 0.0, 1.0);

  float headW = 14.0 + 2.0 * uLine;
  float tailL = 0.16 * halfP;
  float meetW = 0.06 * perimeter;
  float pulseLine = 0.0;
  float pulseGlow = 0.0;
  for (int i = 0; i < ${MAX_PULSES}; i++) {
    vec4 pulse = uPulses[i];
    if (pulse.z <= 0.0 && pulse.w <= 0.0) continue;
    float dist = abs(mod(s - pulse.x * perimeter + halfP, perimeter) - halfP);
    float delta = dist - pulse.y * halfP;
    float head = exp(-delta * delta / (headW * headW));
    float wide = exp(-delta * delta / (25.0 * headW * headW));
    float tail = exp(min(delta, 0.0) / tailL) * (1.0 - smoothstep(-headW, headW, delta));
    pulseLine += pulse.z * (head + 0.55 * tail);
    pulseGlow += pulse.z * (0.9 * wide + 0.35 * tail);
    float meet = halfP - dist;
    pulseGlow += pulse.w * exp(-meet * meet / (meetW * meetW));
  }
  float introDelta = startDist - uIntro.y;
  pulseLine += uIntro.w * exp(-introDelta * introDelta / (headW * headW));
  pulseGlow += uIntro.w * 0.7 * exp(-introDelta * introDelta / (25.0 * headW * headW));

  float hue = 0.5 + 0.5 * cos(TAU * s / perimeter - uPhase + 0.9 * uNoise * v);
  vec3 lch = mix(uLchA, uLchB, hue);
  float lift = 1.0 + 0.12 * uLift;

  float lineLight = line * ((1.25 * lineAmp + 0.9 * swell) * drawn + 2.2 * pulseLine);
  float haloLight = halo * ((0.25 * lineAmp + 0.3 * swell) * drawn + 0.7 * pulseLine);
  float glowLight = inside * (body * uGlow * (glowAmp + 0.8 * swell) * texture * reveal + tight * pulseGlow);

  vec3 color;
  float alpha;
  if (uInk > 0.5) {
    vec3 ink = encode(fromLch(vec3(clamp(lch.x * 0.8, 0.36, 0.6), lch.y * 1.12 + 0.02, lch.z)));
    vec3 tint = encode(fromLch(vec3(clamp(lch.x * 0.92 + 0.06, 0.55, 0.78), lch.y * 1.05 + 0.01, lch.z)));
    float aLine = clamp(line * ((0.55 + 0.35 * lineAmp + 0.35 * swell) * drawn + 0.9 * pulseLine) * min(uIntensity, 1.5), 0.0, 1.0);
    float soft = (glowLight + haloLight * 0.6) * uIntensity * lift;
    float aGlow = clamp(pow(soft, 1.3) * 0.6, 0.0, 0.7);
    alpha = aLine + aGlow * (1.0 - aLine);
    color = alpha > 0.0001 ? (ink * aLine + tint * aGlow * (1.0 - aLine)) / alpha : tint;
  } else {
    vec3 tone = encode(fromLch(lch));
    tone /= max(max(tone.r, max(tone.g, tone.b)), 0.45);
    vec3 deep = encode(fromLch(vec3(lch.x * 0.86, lch.y * 1.3 + 0.02, lch.z)));
    deep /= max(max(deep.r, max(deep.g, deep.b)), 0.45);
    vec3 emission = (tone * (lineLight + haloLight) + deep * glowLight) * uIntensity * lift;
    vec3 shown = 1.0 - exp(-emission * uExposure);
    alpha = max(shown.r, max(shown.g, shown.b));
    color = alpha > 0.0001 ? shown * (1.0 - uBack) / alpha + uBack : uBack;
  }

  if (alpha > 0.002) {
    float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    color += (ign - 0.5) / 255.0;
    alpha += (fract(ign + 0.618034) - 0.5) / 255.0;
    if (uGrain > 0.0) {
      float g = lattice(ivec2(gl_FragCoord.xy) + ivec2(int(uSeed), 17)) / TAU;
      color += (g - 0.5) * uGrain * 0.12;
    }
  } else {
    alpha = 0.0;
  }
  fragColor = vec4(clamp(color, 0.0, 1.0), clamp(alpha, 0.0, 1.0) * uOpacity);
}
`;
let rgbContext = null;
const toRgb = (value) => {
  if (!value || /^rgba?\(/i.test(value)) return value;
  if (!rgbContext) rgbContext = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!rgbContext) return value;
  rgbContext.fillStyle = "#010203";
  rgbContext.fillStyle = value;
  if (String(rgbContext.fillStyle) === "#010203" && value.trim().toLowerCase() !== "#010203") return value;
  rgbContext.clearRect(0, 0, 1, 1);
  rgbContext.fillRect(0, 0, 1, 1);
  const pixel = rgbContext.getImageData(0, 0, 1, 1).data;
  return pixel[3] === 255 ? `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})` : `rgba(${pixel[0]}, ${pixel[1]}, ${pixel[2]}, ${Math.round(pixel[3] / 255 * 1e3) / 1e3})`;
};
function createFrameBorder(root, stage, settingsRef) {
  const doc = root.ownerDocument;
  const view = doc.defaultView ?? window;
  const canvas = doc.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      powerPreference: "high-performance"
    });
  } catch {
    return null;
  }
  renderer.setClearColor(0, 0);
  stage.appendChild(canvas);
  const settings = () => settingsRef.current;
  const pulseSlots = Array.from({ length: MAX_PULSES }, () => new THREE.Vector4(0, 0, 0, 0));
  const idleSlots = Array.from({ length: MAX_IDLE }, () => new THREE.Vector2(0, 0));
  const uniforms = {
    uSize: { value: new THREE.Vector2(1, 1) },
    uDpr: { value: 1 },
    uHalf: { value: new THREE.Vector2(1, 1) },
    uRadius: { value: 0 },
    uPath: { value: new THREE.Vector4(0, 0, 0, 1) },
    uLine: { value: 1 },
    uOuter: { value: 0 },
    uGlow: { value: 0.3 },
    uReach: { value: 110 },
    uNoise: { value: 0.6 },
    uCells: { value: 6 },
    uGrains: { value: 24 },
    uOctaves: { value: 2 },
    uDrift: { value: new THREE.Vector4() },
    uPhase: { value: 0 },
    uLchA: { value: new THREE.Vector3() },
    uLchB: { value: new THREE.Vector3() },
    uBack: { value: new THREE.Vector3(0.04, 0.04, 0.04) },
    uInk: { value: 0 },
    uExposure: { value: 1.5 },
    uIntensity: { value: 1 },
    uOpacity: { value: 1 },
    uGrain: { value: 0 },
    uSeed: { value: 0 },
    uLift: { value: 0 },
    uIntro: { value: new THREE.Vector4(0, 1e6, 1e6, 0) },
    uPulses: { value: pulseSlots },
    uIdle: { value: idleSlots }
  };
  const material = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader,
    fragmentShader,
    uniforms,
    blending: THREE.NoBlending,
    transparent: false,
    depthTest: false,
    depthWrite: false
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let width = 0;
  let height = 0;
  let sized = false;
  let colorKey = "";
  let backgroundAt = -10;
  let flowTime = 0;
  let clock = 0;
  let idleClock = 0;
  let nextSwell = 0;
  let introTime = INTRO_TIME;
  let hover = 0;
  let hoverVelocity = 0;
  let hoverTarget = 0;
  let raf = 0;
  let last = 0;
  let visible = false;
  let destroyed = false;
  let lost = false;
  let press = null;
  let path = {
    line: 1,
    outer: 0,
    halfX: 1,
    halfY: 1,
    radius: 0,
    reach: 1,
    bend: 0,
    hx: 1,
    hy: 1,
    perimeter: 4
  };
  const pulses = [];
  const swells = [];
  const readPage = () => {
    let node = root.parentElement;
    while (node) {
      const fill = parseColor(toRgb(view.getComputedStyle(node).backgroundColor));
      if (fill) return fill;
      node = node.parentElement;
    }
    const text = parseColor(toRgb(view.getComputedStyle(root).color));
    if (text) return luminance(text) > 0.5 ? [0.04, 0.04, 0.04] : [1, 1, 1];
    return view.matchMedia("(prefers-color-scheme: dark)").matches ? [0.04, 0.04, 0.04] : [1, 1, 1];
  };
  const syncColors = () => {
    const s = settings();
    const page = parseColor(s.backgroundColor) ?? readPage();
    const pair = Array.isArray(s.colors) && s.colors.length >= 2 ? s.colors : null;
    const key = [page.join(","), pair ? pair.join(",") : "", s.color ?? ""].join("|");
    if (key === colorKey) return;
    colorKey = key;
    uniforms.uBack.value.set(page[0], page[1], page[2]);
    uniforms.uInk.value = luminance(page) > 0.55 ? 1 : 0;
    let first;
    let second;
    if (pair) {
      first = toLch(toOklab(parseColor(pair[0]) ?? parseColor(DEFAULT_COLORS[0])));
      second = toLch(toOklab(parseColor(pair[1]) ?? parseColor(DEFAULT_COLORS[1])));
    } else if (parseColor(s.color)) {
      first = toLch(toOklab(parseColor(s.color)));
      second = [Math.min(first[0] + 0.05, 0.95), first[1], first[2] + 0.5];
    } else {
      first = toLch(toOklab(parseColor(DEFAULT_COLORS[0])));
      second = toLch(toOklab(parseColor(DEFAULT_COLORS[1])));
    }
    if (first[1] < 0.02) first[2] = second[2];
    if (second[1] < 0.02) second[2] = first[2];
    let turn = second[2] - first[2];
    turn = ((turn + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    uniforms.uLchA.value.set(first[0], first[1], first[2]);
    uniforms.uLchB.value.set(second[0], second[1], first[2] + turn);
  };
  const measure = () => {
    const s = settings();
    const line = clamp(finite(s.lineWidth, 1), 0, 12);
    const short = Math.min(width, height);
    const outer = clamp(finite(s.inset, 0), 0, Math.max(short / 2 - line - 4, 0));
    const halfX = Math.max(width / 2 - outer - line / 2, 1);
    const halfY = Math.max(height / 2 - outer - line / 2, 1);
    const limit = Math.min(halfX, halfY);
    const radius = clamp(finite(s.radius, 16) - line / 2, 0, limit);
    let reach = s.glowWidth !== void 0 ? finite(s.glowWidth, 110) : s.borderWidth !== void 0 ? finite(s.borderWidth, 0.22) * width * 0.7 : 110;
    if (s.falloff !== void 0) reach *= Math.sqrt(6 / clamp(finite(s.falloff, 6), 1, 20));
    reach = clamp(reach, 4, limit * 0.5);
    const bend = Math.min(Math.max(radius, reach * 1.75), limit);
    const hx = Math.max(halfX - bend, 0);
    const hy = Math.max(halfY - bend, 0);
    return {
      line,
      outer,
      halfX,
      halfY,
      radius,
      reach,
      bend,
      hx,
      hy,
      perimeter: Math.max(4 * (hx + hy) + 2 * Math.PI * bend, 1)
    };
  };
  const readSize = () => {
    const s = settings();
    const nextWidth = Math.round(root.clientWidth);
    const nextHeight = Math.round(root.clientHeight);
    if (nextWidth < 2 || nextHeight < 2) {
      sized = false;
      return false;
    }
    const ratio = Math.min(view.devicePixelRatio || 1, clamp(finite(s.dpr, 2), 0.5, 3));
    if (sized && nextWidth === width && nextHeight === height && renderer.getPixelRatio() === ratio)
      return false;
    sized = true;
    width = nextWidth;
    height = nextHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    return true;
  };
  const travelTime = () => 1.5 / clamp(finite(settings().pulseSpeed, 1), 0.2, 4);
  const applyUniforms = () => {
    const s = settings();
    path = measure();
    const u = uniforms;
    const p = path.perimeter;
    const scale = clamp(finite(s.noiseScale, 3), 0.2, 12);
    u.uSize.value.set(width, height);
    u.uDpr.value = canvas.width / Math.max(width, 1);
    u.uHalf.value.set(path.halfX, path.halfY);
    u.uRadius.value = path.radius;
    u.uPath.value.set(path.hx, path.hy, path.bend, p);
    u.uLine.value = path.line;
    u.uOuter.value = path.outer;
    u.uGlow.value = clamp(finite(s.glow, 0.5), 0, 3) * 0.6;
    u.uReach.value = path.reach;
    u.uNoise.value = clamp(finite(s.noise ?? s.noiseStrength, 0.6), 0, 1);
    u.uCells.value = Math.max(2, Math.round(p * scale / 1800));
    u.uGrains.value = Math.max(3, Math.round(p * scale / (3 * 1.3 * path.reach)));
    u.uOctaves.value = s.noiseOctaves !== void 0 ? clamp(Math.round(finite(s.noiseOctaves, 2)), 1, 3) : 2;
    const travel = flowTime * FLOW_RATE;
    u.uDrift.value.set(travel % p, travel * 1.6 % p, flowTime * 0.09, travel * 1.3 % p);
    u.uPhase.value = flowTime * Math.PI * 2 / 70 % (Math.PI * 2);
    u.uExposure.value = 1.5 * (s.gamma !== void 0 ? Math.sqrt(clamp(finite(s.gamma, 2), 0.5, 5) / 2) : 1);
    u.uIntensity.value = clamp(finite(s.intensity, 1), 0, 4);
    u.uOpacity.value = clamp(finite(s.opacity, 1), 0, 1);
    u.uGrain.value = clamp(finite(s.grain, 0), 0, 1);
    u.uSeed.value = Math.floor(clock * 60) % 997;
    u.uLift.value = clamp(hover, 0, 1.2);
    const halfP = p / 2;
    if (introTime < INTRO_TIME) {
      const lineK = easeInOut(clamp(introTime / 1.8, 0, 1));
      const glowK = easeInOut(clamp((introTime - 0.35) / 2.1, 0, 1));
      u.uIntro.value.set(
        path.hx / p,
        lineK * (halfP + 60),
        glowK * (halfP * 1.6),
        smooth(0, 0.12, introTime) * (1 - smooth(1.3, 2.1, introTime)) * 0.9
      );
    } else {
      u.uIntro.value.set(0, 1e6, 1e6, 0);
    }
    const duration = travelTime();
    for (let i = 0; i < MAX_PULSES; i++) {
      const pulse = pulses[i];
      if (!pulse) {
        pulseSlots[i].set(0, 0, 0, 0);
        continue;
      }
      const age = clock - pulse.born;
      const progress = Math.min(age / duration, 1);
      const front = 1 - Math.pow(1 - progress, 1.7);
      const amp = smooth(0, 0.05, age) * (1 - 0.3 * progress) * (1 - smooth(duration, duration + 0.8, age));
      const meet = 0.9 * smooth(0.7 * duration, duration, age) * (1 - smooth(duration, duration + 1.2, age));
      pulseSlots[i].set(pulse.at, front, amp, meet);
    }
    const strength = clamp(finite(s.idleStrength, 1), 0, 3);
    for (let i = 0; i < MAX_IDLE; i++) {
      const swell = swells[i];
      if (!swell) {
        idleSlots[i].set(0, 0);
        continue;
      }
      const envelope = Math.pow(Math.sin(Math.PI * clamp((idleClock - swell.born) / swell.life, 0, 1)), 2);
      idleSlots[i].set(swell.at, envelope * swell.gain * swell.fade * strength);
    }
  };
  const render = () => {
    if (!sized) return;
    if (performance.now() - backgroundAt > 1e3) {
      backgroundAt = performance.now();
      syncColors();
    }
    applyUniforms();
    renderer.render(scene, camera);
  };
  const spawnSwell = () => {
    const offset = Math.random();
    let best = offset;
    let bestGap = -1;
    for (let i = 0; i < 16; i++) {
      const candidate = wrap(offset + i / 16);
      let gap = 1;
      for (const other of swells) {
        const apart = Math.abs(candidate - other.at);
        gap = Math.min(gap, apart, 1 - apart);
      }
      if (gap > bestGap) {
        bestGap = gap;
        best = candidate;
      }
    }
    swells.push({
      at: best,
      rate: 0.7 + Math.random() * 0.6,
      born: idleClock,
      life: 8 + Math.random() * 4,
      gain: 0.75 + Math.random() * 0.25,
      fade: 1
    });
  };
  const schedule = () => {
    if (destroyed || lost || !visible || raf) return;
    raf = requestAnimationFrame(frame);
  };
  const frame = (now) => {
    raf = 0;
    if (destroyed || lost) return;
    const s = settings();
    const dt = last && now - last < 100 ? clamp((now - last) / 1e3, 0, 0.05) : 1 / 60;
    last = now;
    const moving = !s.reduced && !s.paused;
    if (s.reduced || !s.interactive) hoverTarget = 0;
    const stiffness = 3.2;
    hoverVelocity += (-stiffness * stiffness * (hover - hoverTarget) - 2 * stiffness * hoverVelocity) * dt;
    hover += hoverVelocity * dt;
    if (moving) {
      const legacy = clamp(finite(s.speed, 0.1) / 0.1, 0, 20);
      flowTime += dt * clamp(finite(s.flowSpeed, 1), 0, 6) * legacy * (1 + 1.1 * hover);
    }
    clock += dt;
    if (introTime < INTRO_TIME) introTime = s.reduced ? INTRO_TIME : introTime + dt;
    const idleCount = s.reduced ? 0 : clamp(Math.round(finite(s.idlePulses, 3)), 0, MAX_IDLE);
    if (moving) {
      const step = dt * (1 + 0.6 * hover);
      const drift = step * clamp(finite(s.idleSpeed, 1), 0, 5) * 0.012;
      idleClock += step;
      for (let i = 0; i < swells.length; i++) {
        const swell = swells[i];
        swell.at = wrap(swell.at + drift * swell.rate);
        const surplus = i < swells.length - idleCount;
        swell.fade = surplus ? swell.fade * Math.exp(-step / 0.5) : Math.min(1, swell.fade + step * 2);
      }
      for (let i = swells.length - 1; i >= 0; i--)
        if (idleClock - swells[i].born > swells[i].life || swells[i].fade < 2e-3) swells.splice(i, 1);
      if (introTime >= INTRO_TIME && swells.length < idleCount && idleClock >= nextSwell) {
        spawnSwell();
        nextSwell = idleClock + 10 / Math.max(idleCount, 1) * (0.6 + Math.random() * 0.4);
      }
    }
    const duration = travelTime();
    for (let i = pulses.length - 1; i >= 0; i--)
      if (clock - pulses[i].born > duration + 1.25) pulses.splice(i, 1);
    render();
    const settling = Math.abs(hover - hoverTarget) > 1e-3 || Math.abs(hoverVelocity) > 1e-3;
    const animating = moving || settling || pulses.length > 0 || introTime < INTRO_TIME;
    if (animating && !doc.hidden) raf = requestAnimationFrame(frame);
    else last = 0;
  };
  const addPulse = (at) => {
    if (pulses.length >= MAX_PULSES) pulses.shift();
    pulses.push({ at: wrap(at), born: clock });
  };
  const pulseAt = (x, y) => {
    if (!sized) return;
    path = measure();
    const position = along(x - width / 2, height / 2 - y, path);
    addPulse(position / path.perimeter);
  };
  const isControl = (target) => {
    const element = target;
    return !!element && typeof element.closest === "function" && !!element.closest(
      "a,button,input,textarea,select,label,summary,[role=button],[contenteditable=true]"
    );
  };
  const fire = (event) => {
    const s = settings();
    if (!s.interactive || s.reduced || s.paused) return;
    const box = root.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0 || !sized) return;
    const x = (event.clientX - box.left) / box.width * width;
    const y = (event.clientY - box.top) / box.height * height;
    pulseAt(x, y);
    schedule();
  };
  const onPointerDown = (event) => {
    if (!event.isPrimary || isControl(event.target)) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.pointerType === "touch") {
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now() };
      return;
    }
    fire(event);
  };
  const onPointerUp = (event) => {
    const current = press;
    press = null;
    if (!current || current.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - current.x, event.clientY - current.y) > 10) return;
    if (performance.now() - current.time > 600) return;
    fire(event);
  };
  const onPointerMove = (event) => {
    if (event.pointerType === "touch") return;
    const s = settings();
    hoverTarget = s.interactive && !s.reduced ? 1 : 0;
    schedule();
  };
  const onPointerLeave = (event) => {
    if (event.pointerType === "touch") return;
    hoverTarget = 0;
    schedule();
  };
  const onPointerCancel = () => {
    press = null;
  };
  const onVisibility = () => {
    last = 0;
    schedule();
  };
  const onLost = (event) => {
    event.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const onRestored = () => {
    lost = false;
    colorKey = "";
    schedule();
  };
  const resizeObserver = new ResizeObserver(() => {
    if (readSize()) {
      render();
      schedule();
    }
  });
  const intersection = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      schedule();
    },
    { rootMargin: "120px" }
  );
  root.addEventListener("pointerdown", onPointerDown);
  root.addEventListener("pointerup", onPointerUp);
  root.addEventListener("pointermove", onPointerMove);
  root.addEventListener("pointerleave", onPointerLeave);
  root.addEventListener("pointercancel", onPointerCancel);
  doc.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  resizeObserver.observe(root);
  intersection.observe(root);
  if (settings().intro && !settings().reduced) introTime = 0;
  flowTime = settings().reduced ? 14 : 0;
  readSize();
  syncColors();
  return {
    sync: () => {
      backgroundAt = -10;
      readSize();
      last = 0;
      if (!raf && visible) {
        render();
        schedule();
      }
    },
    pulse: (x, y) => {
      const s = settings();
      if (s.reduced || !sized) return;
      if (x === void 0 || y === void 0 || !Number.isFinite(x) || !Number.isFinite(y))
        addPulse(Math.random());
      else pulseAt(x, y);
      schedule();
    },
    replay: () => {
      if (settings().reduced) return;
      introTime = 0;
      swells.length = 0;
      nextSwell = idleClock;
      last = 0;
      schedule();
    },
    destroy: () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersection.disconnect();
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointerup", onPointerUp);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.removeEventListener("pointercancel", onPointerCancel);
      doc.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      scene.remove(mesh);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.remove();
    }
  };
}
export const FrameBorder = forwardRef(function FrameBorder2({
  colors,
  backgroundColor = "transparent",
  radius = 16,
  lineWidth = 1,
  inset = 0,
  glow = 0.5,
  glowWidth,
  noise,
  noiseScale = 3,
  flowSpeed = 1,
  pulseSpeed = 1,
  idlePulses = 3,
  idleSpeed = 1,
  idleStrength = 1,
  intensity = 1,
  opacity = 1,
  grain = 0,
  interactive = true,
  intro = true,
  paused = false,
  dpr = 2,
  width = "100%",
  height = "100%",
  className,
  style,
  children,
  color,
  speed,
  borderWidth,
  falloff,
  noiseStrength,
  noiseOctaves,
  gamma
}, ref) {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const controllerRef = useRef(null);
  const reduced = useSyncExternalStore(subscribeToMotion, readMotion, () => false);
  const settings = {
    colors,
    color,
    backgroundColor,
    radius,
    lineWidth,
    inset,
    glow,
    glowWidth,
    borderWidth,
    falloff,
    noise,
    noiseStrength,
    noiseScale,
    noiseOctaves,
    flowSpeed,
    speed,
    pulseSpeed,
    idlePulses,
    idleSpeed,
    idleStrength,
    intensity,
    opacity,
    gamma,
    grain,
    interactive,
    intro,
    paused,
    dpr,
    reduced
  };
  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
    controllerRef.current?.sync();
  });
  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const controller = createFrameBorder(root, stage, settingsRef);
    controllerRef.current = controller;
    return () => {
      controller?.destroy();
      controllerRef.current = null;
    };
  }, []);
  useImperativeHandle(
    ref,
    () => ({
      pulse: (x, y) => controllerRef.current?.pulse(x, y),
      replay: () => controllerRef.current?.replay()
    }),
    []
  );
  const fill = isClear(backgroundColor) ? void 0 : backgroundColor;
  const corner = Math.max(Number.isFinite(radius) ? radius : 16, 0) + Math.max(Number.isFinite(inset) ? inset : 0, 0);
  return <div
    ref={rootRef}
    className={cn("relative isolate overflow-hidden", className)}
    style={{ width, height, borderRadius: corner, backgroundColor: fill, ...style }}
  >
      <div
    ref={stageRef}
    aria-hidden="true"
    style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
  />
      {children ? <div className="relative z-1 h-full w-full">{children}</div> : null}
    </div>;
});
FrameBorder.displayName = "FrameBorder";
export default FrameBorder;
