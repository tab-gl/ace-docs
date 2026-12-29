<script setup>
/**
 * Rare UI's RailToc, mounted in the aside.
 *
 * VitePress still owns the headings; this only replaces how they are listed. The
 * built-in outline is hidden (a11y: it is the same set of links, rendered by the
 * component below), and the component tracks the active section itself.
 */
import { computed } from "vue";
import { useData } from "vitepress";
import AstryxIsland from "./AstryxIsland.vue";
import { useHeadings } from "../lib/headings.js";

const { page } = useData();

const loadRailToc = () => import("../rareui/rail-toc.tsx");

const items = useHeadings(page);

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
