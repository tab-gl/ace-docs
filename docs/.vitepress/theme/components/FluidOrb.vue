<script setup>
/**
 * Fluid Orb — an animated WebGL orb with drifting fluid shading.
 *
 * A recreation of the voice-mode orb pattern popularised by ChatGPT and
 * published as "Fluid Orb" by Rare UI (https://rareui.com). This is an
 * independent Vue/WebGL implementation for Ask TAB: a single fragment shader
 * over a full-screen quad, no dependencies, no canvas library.
 *
 * Bands: white on top, a pale tint of the colour in the middle, the full colour
 * at the bottom, with domain-warped noise drifting through them. Ambient only —
 * it never reacts to the pointer. Honours prefers-reduced-motion by drawing one
 * still frame.
 */
import { onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps({
  size: { type: Number, default: 168 },
  /** Any CSS colour; defaults to the theme's --ace-orange token. */
  color: { type: String, default: "" }
});

const host = ref(null);
const canvas = ref(null);
const failed = ref(false);

let frame = 0;
let gl = null;
let startedAt = 0;
let reduceMotion = false;
let onVisibility = null;

const VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uColor;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 5; i++) {
    value += amplitude * noise(p);
    p *= 2.03;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * 2.0;
  float radius = length(p);

  // Domain warp: two slowly drifting noise fields push the third around, which
  // is what makes the bands blend and reform instead of sliding.
  vec2 q = vec2(
    fbm(uv * 2.1 + vec2(uTime * 0.055, uTime * 0.02)),
    fbm(uv * 2.1 + vec2(4.7 - uTime * 0.04, uTime * 0.03))
  );
  float n = fbm(uv * 2.6 + q * 1.7 + vec2(0.0, uTime * 0.05));

  // Vertical bands, wobbled by the noise.
  float y = uv.y + (n - 0.5) * 0.34;

  vec3 full = uColor;
  vec3 pale = mix(uColor, vec3(1.0), 0.74);
  vec3 white = vec3(1.0);

  vec3 colour = mix(full, pale, smoothstep(0.34, 0.58, y));
  colour = mix(colour, white, smoothstep(0.62, 0.86, y));

  // A touch of shading so the fluid reads as volume rather than stripes.
  colour *= 0.93 + 0.13 * n;

  // Soft edge: the orb is a circle on a transparent canvas.
  float mask = smoothstep(1.0, 0.965, radius);
  float rim = smoothstep(0.86, 1.0, radius);
  colour = mix(colour, colour * 0.97, rim);

  gl_FragColor = vec4(colour, mask);
}`;

/** "#F75001" / "#f70" / "rgb(...)" → [r, g, b] in 0..1. */
function toRgb(input) {
  const value = String(input || "").trim();
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const digits = hex[1].length === 3
      ? hex[1].split("").map((d) => d + d).join("")
      : hex[1];
    return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16) / 255);
  }
  const rgb = value.match(/rgba?\(([^)]+)\)/i);
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    if (parts.length >= 3) return parts.slice(0, 3).map((n) => Math.min(Math.max(n, 0), 255) / 255);
  }
  return [0.902, 0.435, 0.125]; // --ace-orange, used only if the token is unreadable
}

function resolveColor() {
  if (props.color) return toRgb(props.color);
  const el = host.value;
  if (!el || typeof getComputedStyle !== "function") return toRgb("");
  const token = getComputedStyle(el).getPropertyValue("--ace-orange").trim();
  return toRgb(token);
}

function compile(glc, type, source) {
  const shader = glc.createShader(type);
  glc.shaderSource(shader, source);
  glc.compileShader(shader);
  if (!glc.getShaderParameter(shader, glc.COMPILE_STATUS)) {
    glc.deleteShader(shader);
    return null;
  }
  return shader;
}

function draw(time) {
  if (!gl || !canvas.value) return;
  gl.uniform1f(gl.getUniformLocation(gl.program, "uTime"), time);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

function start() {
  const el = canvas.value;
  if (!el) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  el.width = Math.round(props.size * dpr);
  el.height = Math.round(props.size * dpr);

  gl = el.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false })
    || el.getContext("experimental-webgl", { alpha: true, antialias: true });
  if (!gl) {
    failed.value = true;
    return;
  }

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  if (!vertex || !fragment) {
    failed.value = true;
    return;
  }

  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    failed.value = true;
    return;
  }
  gl.program = program;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const [r, g, b] = resolveColor();
  gl.uniform3f(gl.getUniformLocation(program, "uColor"), r, g, b);
  gl.uniform2f(gl.getUniformLocation(program, "uRes"), el.width, el.height);
  gl.viewport(0, 0, el.width, el.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  if (reduceMotion) {
    // A still frame, taken a little into the drift so it is not an even gradient.
    draw(6.5);
    return;
  }

  startedAt = performance.now();
  const tick = (now) => {
    draw((now - startedAt) / 1000);
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  // Stop burning frames while the tab is hidden.
  onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      startedAt = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };
  document.addEventListener("visibilitychange", onVisibility);
}

onMounted(start);

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  if (onVisibility) document.removeEventListener("visibilitychange", onVisibility);
  if (gl) {
    const lose = gl.getExtension("WEBGL_lose_context");
    if (lose) lose.loseContext();
    gl = null;
  }
});
</script>

<template>
  <div
    ref="host"
    class="ask-tab__orb"
    data-slot="fluid-orb"
    :style="{ width: `${size}px`, height: `${size}px` }"
  >
    <canvas
      v-show="!failed"
      ref="canvas"
      class="ask-tab__orb-canvas"
      :width="size"
      :height="size"
      aria-hidden="true"
    />
    <div v-if="failed" class="ask-tab__orb-fallback" aria-hidden="true" />
  </div>
</template>
