<script setup>
/**
 * Rare UI's ScrollProgress, mounted once per page.
 *
 * It floats at the bottom of the viewport, shows the reading progress as a ring
 * that fills as the page scrolls, names the section you are reading and lists
 * the page sections, so it also works as a jump menu on long pages.
 */
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useData } from "vitepress";
import AstryxIsland from "./AstryxIsland.vue";
import { headingsFromDom, headingsFromPage } from "../lib/headings.js";

const { page, route } = useData();
const loadScrollProgress = () => import("../rareui/scroll-progress.tsx");

// page.headers is the build-time list of headings; the rendered headings are the
// fallback. Re-reading the DOM also drops a heading the page has since hidden.
const domItems = ref([]);

function readHeadings() {
  domItems.value = headingsFromDom();
}

const sections = computed(() => {
  const fromPage = headingsFromPage(page.value.headers);
  return (fromPage.length ? fromPage : domItems.value).map(({ id, label }) => ({ id, label }));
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

const islandProps = computed(() => ({ sections: sections.value, offset: 120 }));
</script>

<template>
  <AstryxIsland :load="loadScrollProgress" export-name="ScrollProgress" :props="islandProps" />
</template>
