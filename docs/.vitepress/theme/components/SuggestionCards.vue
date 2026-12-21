<script setup>
/**
 * Icebreaker cards for the empty state: the label, the question it will ask, and
 * a plain button surface, so the first tap is an informed one rather than a
 * guess about what "Quick start" means.
 */
import SolarIcon from "./SolarIcon.vue";

defineProps({
  items: { type: Array, default: () => [] }
});

defineEmits(["select"]);

/** Spotlight follows the pointer across the card (Magic UI / React Bits pattern). */
function trackSpotlight(event) {
  const el = event.currentTarget;
  if (!el?.getBoundingClientRect) return;
  const box = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${event.clientX - box.left}px`);
  el.style.setProperty("--my", `${event.clientY - box.top}px`);
}
</script>

<template>
  <ul class="ask-tab__starters" aria-label="Suggested questions">
    <li v-for="(item, index) in items" :key="item.question">
      <button
        type="button"
        class="ask-tab__starter"
        @pointermove="trackSpotlight"
        @pointerdown="trackSpotlight"
        @click="$emit('select', item.question)"
      >
        <span class="ask-tab__starter-index" aria-hidden="true">{{ String(index + 1).padStart(2, "0") }}</span>
        <span class="ask-tab__starter-copy">
          <span class="ask-tab__starter-title">{{ item.label }}</span>
          <span class="ask-tab__starter-hint">{{ item.question }}</span>
        </span>
        <SolarIcon name="chevron-down" :size="14" class="ask-tab__starter-arrow" />
      </button>
    </li>
  </ul>
</template>
