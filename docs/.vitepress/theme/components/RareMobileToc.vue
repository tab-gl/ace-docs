<script setup>
/**
 * Mobile "On this page": Rare UI's RailToc in a disclosure inside the local nav
 * (the sticky "Menu" bar).
 *
 * VitePress renders its own outline in a dropdown on small screens; this replaces
 * it with the same rail the aside uses on desktop, so both viewports show one TOC
 * built from one component.
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { useData } from "vitepress";
import AstryxIsland from "./AstryxIsland.vue";

const { page, route } = useData();
const loadRailToc = () => import("../rareui/rail-toc.tsx");

// page.headers fills after hydration, so the rendered headings are the fallback.
const domItems = ref([]);

const items = computed(() => {
  const fromPage = fromHeaders(page.value.headers);
  return fromPage.length ? fromPage : domItems.value;
});

// page.headers is a tree (h2 with its h3 children); flatten it to the same
// list the DOM fallback reads.
function fromHeaders(headers) {
  const out = [];
  const walk = (list) => {
    for (const header of list || []) {
      if (header.level <= 3) out.push({ id: header.slug, label: header.title, depth: header.level });
      if (header.children?.length) walk(header.children);
    }
  };
  walk(headers);
  return out;
}

function readHeadings() {
  domItems.value = [...document.querySelectorAll(".vp-doc h2[id], .vp-doc h3[id]")].map((heading) => ({
    id: heading.id,
    label: heading.textContent.replace(/​/g, "").trim(),
    depth: Number(heading.tagName.slice(1))
  }));
}

// The bar is rendered (and removed) by VitePress, so track it as the teleport target.
const bar = shallowRef(null);
const open = ref(false);
let observer;

function syncBar() {
  const el = document.querySelector(".VPLocalNav .container");
  if (bar.value !== el) bar.value = el;
}

function closeOutside(event) {
  if (open.value && !event.target.closest?.(".rare-mobile-toc")) open.value = false;
}

function closeOnEscape(event) {
  if (event.key === "Escape") open.value = false;
}

function closeOnLink(event) {
  if (event.target.closest("a, li, button")) open.value = false;
}

onBeforeUnmount(() => {
  observer?.disconnect();
  document.removeEventListener("click", closeOutside);
  document.removeEventListener("keydown", closeOnEscape);
});

onMounted(() => {
  observer = new MutationObserver(syncBar);
  observer.observe(document.querySelector(".Layout") || document.body, { childList: true, subtree: true });
  syncBar();
  document.addEventListener("click", closeOutside);
  document.addEventListener("keydown", closeOnEscape);
  readHeadings();
  // The page content hydrates after this component; read again once it has.
  setTimeout(readHeadings, 250);
  setTimeout(readHeadings, 900);
});
watch(() => route.path, () => (open.value = false));
watch(() => route.path, () => nextTick(() => setTimeout(readHeadings, 120)));

const islandProps = computed(() => ({ items: items.value, title: "", offset: 144, indent: 14 }));
</script>

<template>
  <Teleport v-if="bar" :to="bar">
    <details v-if="items.length" class="rare-mobile-toc" :open="open" @toggle="open = $event.target.open">
      <summary>On this page</summary>
      <div class="rare-mobile-toc__panel" @click="closeOnLink">
        <!-- Mounted on open, so the rail measures a visible list and starts at the current heading. -->
        <AstryxIsland v-if="open" :load="loadRailToc" export-name="RailToc" :props="islandProps" />
      </div>
    </details>
  </Teleport>
</template>
