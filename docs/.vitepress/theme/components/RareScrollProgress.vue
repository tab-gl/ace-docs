<script setup>
/**
 * Rare UI's ScrollProgress, mounted once per page.
 *
 * It floats at the bottom of the viewport, shows the reading progress as a ring
 * that fills as the page scrolls, names the section you are reading and lists
 * the page sections, so it also works as a jump menu on long pages.
 */
import { computed } from "vue";
import { useData } from "vitepress";
import AstryxIsland from "./AstryxIsland.vue";
import { useHeadings } from "../lib/headings.js";

const { page } = useData();
const loadScrollProgress = () => import("../rareui/scroll-progress.tsx");

const headings = useHeadings(page);
const sections = computed(() => headings.value.map(({ id, label }) => ({ id, label })));

const islandProps = computed(() => ({ sections: sections.value, offset: 120 }));
</script>

<template>
  <AstryxIsland :load="loadScrollProgress" export-name="ScrollProgress" :props="islandProps" />
</template>
