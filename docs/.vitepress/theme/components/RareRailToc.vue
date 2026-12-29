<script setup>
/**
 * Rare UI's RailToc, mounted in the aside.
 *
 * VitePress still owns the headings; this only replaces how they are listed. The
 * built-in outline is hidden (a11y: it is the same set of links, rendered by the
 * component below), and the component tracks the active section itself.
 */
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";
import AstryxIsland from "./AstryxIsland.vue";
import { headingsFromDom, headingsFromPage } from "../lib/headings.js";

const { page, route } = useData();

const loadRailToc = () => import("../rareui/rail-toc.tsx");

// page.headers is the build-time list of headings; the rendered headings are the
// fallback. Re-reading the DOM also drops a heading the page has since hidden
// (the FAQ island hides its questions), because it re-runs the list below.
const domItems = ref([]);

function readHeadings() {
  domItems.value = headingsFromDom();
}

const items = computed(() => {
  const fromPage = headingsFromPage(page.value.headers);
  return fromPage.length ? fromPage : domItems.value;
});

onMounted(() => {
  readHeadings();
  // The page content hydrates after this component; read again once it has.
  setTimeout(readHeadings, 250);
  setTimeout(readHeadings, 900);
});

watch(
  () => route.path,
  () => nextTick(() => setTimeout(readHeadings, 120))
);

const islandProps = computed(() => ({
  items: items.value,
  title: "On this page",
  offset: 96,
  indent: 14
}));
</script>

<template>
  <div class="rare-rail-toc">
    <AstryxIsland :load="loadRailToc" export-name="RailToc" :props="islandProps" />
  </div>
</template>
