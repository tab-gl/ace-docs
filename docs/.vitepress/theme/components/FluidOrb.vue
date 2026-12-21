<script setup>
/**
 * Fluid Orb — an animated WebGL orb with drifting fluid shading.
 *
 * Bands: white on top, a pale tint of the colour in the middle, the full colour
 * at the bottom, with domain-warped noise drifting through them.
 *
 * Reactive by design:
 * - `level` (0..1) is the listener's voice: it speeds the drift, widens the band
 *   wobble and lifts the glow, so the orb answers speech instead of idling.
 * - the pointer (or a finger) pulls the fluid toward it and adds a soft highlight.
 *
 * Honours prefers-reduced-motion by drawing one still frame, and falls back to a
 * CSS gradient where WebGL is unavailable. The shader is written for this site;
 * the look follows the voice-mode orbs published by rareui.com, magicui.design
 * and reactbits.dev.
 */
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps({
  size: { type: Number, default: 168 },
  /** Any CSS colour; defaults to the theme's --ace-orange token. */
  color: { type: String, default: "" },
  /** Voice energy, 0 (silent) to 1 (speaking). */
  level: { type: Number, default: 0 },
  /** Whether the pointer pulls the fluid toward it. */
  interactive: { type: Boolean, default: true }
});

const host = ref(null);
const canvas = ref(null);
const failed = ref(false);

let frame = 0;
let gl = null;
let uniforms = {};
let startedAt = 0;
let reduceMotion = false;
let onVisibility = null;
let onPointerMove = null;
let onPointerLeave = null;

// Eased values, so a jump in level or a quick swipe still reads as fluid.
const eased = { level: 0, x: 0.5, y: 0.5 };
const pointer = { x: 0.5, y: 0.5, active: false };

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
uniform float uLevel;
uniform vec2 uPointer;
uniform float uPointerActive;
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

  // Speech makes the fluid move faster and breathe wider.
  float time = uTime * (0.62 + 0.95 * uLevel);
  float pull = (uPointer - 0.5) * 0.42 * uPointerActive;

  // Domain warp: two drifting noise fields push the third around, which is what
  // makes the bands blend and reform instead of sliding.
  vec2 q = vec2(
    fbm(uv * 2.1 + pull + vec2(time * 0.055, time * 0.02)),
    fbm(uv * 2.1 + pull.yx + vec2(4.7 - time * 0.04, time * 0.03))
  );
  float n = fbm(uv * 2.6 + q * 1.7 + vec2(0.0, time * 0.05));

  // Vertical bands, wobbled by the noise and a little by how loud the room is.
  float y = uv.y + (n - 0.5) * (0.32 + 0.14 * uLevel);

  vec3 full = uColor;
  vec3 pale = mix(uColor, vec3(1.0), 0.74);
  vec3 white = vec3(1.0);

  vec3 colour = mix(full, pale, smoothstep(0.34, 0.58, y));
  colour = mix(colour, white, smoothstep(0.62, 0.86, y));

  // A touch of shading so the fluid reads as volume rather than stripes.
  colour *= 0.93 + 0.13 * n;

  // Speech deepens the colour instead of washing it out, so the orb stays warm
  // while it reacts.
  colour = mix(colour, full, 0.3 * uLevel);

  // The pointer lights the spot it hovers.
  float d = length(uv - uPointer);
  colour += 0.14 * smoothstep(0.55, 0.0, d) * uPointerActive * (0.45 + uLevel);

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
  if (!gl) return;

  // Ease toward the target level and pointer, so both read as motion.
  eased.level += ((props.level || 0) - eased.level) * 0.14;
  eased.x += (pointer.x - eased.x) * 0.12;
  eased.y += (pointer.y - eased.y) * 0.12;

  gl.uniform1f(uniforms.time, time);
  gl.uniform1f(uniforms.level, Math.min(Math.max(eased.level, 0), 1));
  gl.uniform2f(uniforms.pointer, eased.x, 1 - eased.y);
  gl.uniform1f(uniforms.pointerActive, pointer.active ? 1 : 0);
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
  uniforms = {
    time: gl.getUniformLocation(program, "uTime"),
    level: gl.getUniformLocation(program, "uLevel"),
    pointer: gl.getUniformLocation(program, "uPointer"),
    pointerActive: gl.getUniformLocation(program, "uPointerActive")
  };
  gl.viewport(0, 0, el.width, el.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  if (props.interactive) {
    onPointerMove = (event) => {
      const box = host.value?.getBoundingClientRect();
      if (!box || !box.width || !box.height) return;
      pointer.x = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
      pointer.y = Math.min(Math.max((event.clientY - box.top) / box.height, 0), 1);
      pointer.active = true;
    };
    onPointerLeave = () => {
      pointer.active = false;
    };
    host.value?.addEventListener("pointermove", onPointerMove, { passive: true });
    host.value?.addEventListener("pointerdown", onPointerMove, { passive: true });
    host.value?.addEventListener("pointerleave", onPointerLeave, { passive: true });
  }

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

// A still frame under reduced motion cannot animate, but it can follow the level.
watch(
  () => props.level,
  () => {
    if (reduceMotion && gl) draw(6.5);
  }
);

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  if (onVisibility) document.removeEventListener("visibilitychange", onVisibility);
  if (onPointerMove) host.value?.removeEventListener("pointermove", onPointerMove);
  if (onPointerMove) host.value?.removeEventListener("pointerdown", onPointerMove);
  if (onPointerLeave) host.value?.removeEventListener("pointerleave", onPointerLeave);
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
    :class="{ 'is-live': level > 0.05 }"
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
