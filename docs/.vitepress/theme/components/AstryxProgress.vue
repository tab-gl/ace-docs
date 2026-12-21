<script setup>
/**
 * Reading progress, rendered by Astryx's ProgressBar (a React component) inside a
 * Vue layout, through the island seam. The value is rounded to whole percent so
 * the React tree re-renders at most a hundred times per scroll, not per frame.
 */
import { onBeforeUnmount, onMounted, ref } from "vue";
import AstryxIsland from "./AstryxIsland.vue";

const percent = ref(0);
const loadProgressBar = () => import("@astryxdesign/core/ProgressBar");

let frame = 0;
function update() {
  const doc = document.documentElement;
  const max = doc.scrollHeight - doc.clientHeight;
  const next = max > 0 ? Math.round((doc.scrollTop / max) * 100) : 0;
  if (next !== percent.value) percent.value = next;
}

function onScroll() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    update();
  });
}

onMounted(() => {
  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  if (frame) cancelAnimationFrame(frame);
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onScroll);
});
</script>

<template>
  <div class="astryx-progress">
    <AstryxIsland
      :load="loadProgressBar"
      export-name="ProgressBar"
      :props="{ value: percent, max: 100, label: 'Reading progress', isLabelHidden: true }"
    />
  </div>
</template>
