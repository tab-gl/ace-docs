<script setup>
/**
 * React island: mounts an Astryx (React) component inside this Vue theme.
 *
 * Astryx is React 19 + StyleX; VitePress is Vue. The island is the seam: the Vue
 * side owns layout, state and the docs theme, the island owns one Astryx surface.
 *
 * `load` is a dynamic import so Astryx never enters the server bundle — the page
 * renders its Vue markup first and the island hydrates on the client. `props` is
 * watched, so Vue state (a progress value, a disabled flag) can drive the React
 * component without a second source of truth.
 */
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { createElement } from "react";
import { createRoot } from "react-dom/client";

const props = defineProps({
  /** () => import("@astryxdesign/core/SomeComponent") */
  load: { type: Function, required: true },
  /** Named export to use from that module (Astryx exports components by name). */
  exportName: { type: String, default: "" },
  props: { type: Object, default: () => ({}) },
  /** Rendered by the server and replaced once React mounts. */
  placeholder: { type: String, default: "" }
});

const host = ref(null);
const mounted = shallowRef(false);
let root = null;
let component = null;
let cancelled = false;

function render() {
  if (!root || !component) return;
  root.render(createElement(component, props.props));
}

onMounted(async () => {
  try {
    const module = await props.load();
    if (cancelled) return;
    const named = props.exportName ? module?.[props.exportName] : null;
    component = named ?? module?.default ?? module;
    if (!component) return;
    root = createRoot(host.value);
    render();
    mounted.value = true;
  } catch (error) {
    // A failed island leaves the Vue placeholder in place rather than an empty box.
    console.error("astryx island failed", error);
  }
});

watch(() => props.props, render, { deep: true });

onBeforeUnmount(() => {
  cancelled = true;
  root?.unmount();
  root = null;
});
</script>

<template>
  <div ref="host" class="astryx-island" :data-mounted="mounted ? 'true' : 'false'">
    <slot v-if="!mounted">{{ placeholder }}</slot>
  </div>
</template>
