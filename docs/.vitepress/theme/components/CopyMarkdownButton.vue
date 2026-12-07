<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vitepress";

// Mobile copies are teleported into VitePress's "On this page" dropdown, the
// only place on small screens where the page outline is shown.
const props = defineProps({ mobile: { type: Boolean, default: false } });
const MOBILE_TARGET = ".VPLocalNavOutlineDropdown";
const mobileTarget = ref(null);

function findMobileTarget() {
  mobileTarget.value = document.querySelector(MOBILE_TARGET) ? MOBILE_TARGET : null;
}

onMounted(() => {
  if (props.mobile) nextTick(findMobileTarget);
});

const route = useRoute();
watch(
  () => route.path,
  () => {
    if (props.mobile) nextTick(findMobileTarget);
  }
);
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

async function writeClipboard(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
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
    setState((await writeClipboard(markdown)) ? "copied" : "error");
  } catch {
    setState("error");
  }
}

onBeforeUnmount(() => clearTimeout(resetTimer));
</script>

<template>
  <Teleport v-if="mobile" :to="mobileTarget" :disabled="!mobileTarget">
    <div v-if="mobileTarget" class="copy-markdown copy-markdown--mobile">
      <button
        type="button"
        class="copy-markdown__button"
        :class="`is-${state}`"
        :aria-busy="state === 'loading'"
        :disabled="state === 'loading'"
        @click="copyMarkdown"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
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
      <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="9" y="9" width="13" height="13" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </svg>
      <span>{{ label }}</span>
    </button>
    <span class="visually-hidden" role="status" aria-live="polite">{{ state === "idle" ? "" : label }}</span>
  </div>
</template>
