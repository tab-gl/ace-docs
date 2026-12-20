<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { useData, useRoute } from "vitepress";
import { copyText } from "../lib/clipboard.js";
import SolarIcon from "./SolarIcon.vue";

// Variants:
//  - default:  inline button under the desktop "On this page" outline
//  - mobile:   teleported into the open mobile "On this page" menu
//  - fab:      floating icon button, stacked above the Ask TAB launcher
const props = defineProps({
  mobile: { type: Boolean, default: false },
  fab: { type: Boolean, default: false },
  collapsed: { type: Boolean, default: false }
});

// The mobile menu's .items panel exists only while the menu is open, so the
// target is tracked and the button appears and disappears with it.
const MOBILE_TARGET = ".VPLocalNavOutlineDropdown .items";
const mobileTarget = shallowRef(null);
let observer = null;

function syncMobileTarget() {
  const el = document.querySelector(MOBILE_TARGET);
  if (mobileTarget.value !== el) mobileTarget.value = el;
}

onMounted(() => {
  if (!props.mobile) return;
  observer = new MutationObserver(syncMobileTarget);
  observer.observe(document.querySelector(".VPLocalNav") || document.body, { childList: true, subtree: true });
  syncMobileTarget();
});

onBeforeUnmount(() => {
  observer?.disconnect();
  clearTimeout(resetTimer);
});

const route = useRoute();
const { page, frontmatter } = useData();

// Home and 404 pages have no documentation text to copy, so no button is shown.
const hidden = computed(() => page.value.isNotFound || frontmatter.value.layout === "home" || route.path === "/" || route.path === "/404.html");
const state = ref("idle");
let resetTimer = null;

const labels = {
  idle: "Copy Markdown",
  loading: "Copying…",
  copied: "Copied",
  error: "Copy failed"
};
const label = computed(() => labels[state.value]);

function markdownUrl() {
  const clean = route.path.replace(/\.html$/, "").replace(/\/+$/, "");
  return `${clean || "/index"}.md`;
}

function setState(next) {
  state.value = next;
  clearTimeout(resetTimer);
  if (next === "copied" || next === "error") {
    resetTimer = setTimeout(() => (state.value = "idle"), 2000);
  }
}

async function copyMarkdown() {
  if (state.value === "loading") return;
  setState("loading");
  try {
    const res = await fetch(markdownUrl(), { headers: { Accept: "text/markdown" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const markdown = await res.text();
    setState((await copyText(markdown)) ? "copied" : "error");
  } catch {
    setState("error");
  }
}
</script>

<template>
  <template v-if="!hidden">
  <button
    v-if="fab"
    type="button"
    class="copy-markdown__fab"
    :class="[`is-${state}`, { 'is-collapsed': collapsed }]"
    :aria-label="label"
    :title="label"
    :aria-busy="state === 'loading'"
    :disabled="state === 'loading'"
    @click="copyMarkdown"
  >
    <SolarIcon :name="state === 'copied' ? 'check' : 'copy'" :size="20" />
    <span class="visually-hidden" role="status" aria-live="polite">{{ state === "idle" ? "" : label }}</span>
  </button>

  <Teleport v-else-if="mobile" :to="mobileTarget" :disabled="!mobileTarget">
    <div v-if="mobileTarget" class="copy-markdown copy-markdown--mobile">
      <button
        type="button"
        class="copy-markdown__button"
        :class="`is-${state}`"
        :aria-busy="state === 'loading'"
        :disabled="state === 'loading'"
        @click="copyMarkdown"
      >
        <SolarIcon :name="state === 'copied' ? 'check' : 'copy'" :size="16" />
        <span>{{ label }}</span>
      </button>
      <span class="visually-hidden" role="status" aria-live="polite">{{ state === "idle" ? "" : label }}</span>
    </div>
  </Teleport>

  <div v-else class="copy-markdown copy-markdown--desktop">
    <button
      type="button"
      class="copy-markdown__button"
      :class="`is-${state}`"
      :aria-busy="state === 'loading'"
      :disabled="state === 'loading'"
      @click="copyMarkdown"
    >
      <SolarIcon :name="state === 'copied' ? 'check' : 'copy'" :size="16" />
      <span>{{ label }}</span>
    </button>
    <span class="visually-hidden" role="status" aria-live="polite">{{ state === "idle" ? "" : label }}</span>
  </div>
  </template>
</template>
