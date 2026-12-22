<script setup>
/**
 * Mobile "On this page": Rare UI's RailToc in a disclosure under the local nav.
 *
 * VitePress renders its own outline in a dropdown on small screens; this replaces
 * it with the same rail the aside uses on desktop, so both viewports show one TOC
 * built from one component.
 */
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";
import AstryxIsland from "./AstryxIsland.vue";

const { page, route } = useData();
const loadRailToc = () => import("../rareui/rail-toc.tsx");

// page.headers fills after hydration, so the rendered headings are the fallback.
const domItems = ref([]);

const items = computed(() => {
  const fromPage = (page.value.headers || []).map((header) => ({
    id: header.slug,
    label: header.title,
    depth: header.level
  }));
  return fromPage.length ? fromPage : domItems.value;
});

function readHeadings() {
  domItems.value = [...document.querySelectorAll(".vp-doc h2[id], .vp-doc h3[id]")].map((heading) => ({
    id: heading.id,
    label: heading.textContent.replace(/​/g, "").trim(),
    depth: Number(heading.tagName.slice(1))
  }));
}

onMounted(() => {
  readHeadings();
  // The page content hydrates after this component; read again once it has.
  setTimeout(readHeadings, 250);
  setTimeout(readHeadings, 900);
});
watch(() => route.path, () => nextTick(() => setTimeout(readHeadings, 120)));

const islandProps = computed(() => ({ items: items.value, title: "", offset: 96, indent: 14 }));
</script>

<template>
  <details class="rare-mobile-toc">
    <summary>On this page</summary>
    <div v-if="items.length" class="rare-mobile-toc__panel">
      <AstryxIsland :load="loadRailToc" export-name="RailToc" :props="islandProps" />
    </div>
  </details>
</template>
