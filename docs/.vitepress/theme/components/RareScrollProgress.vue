<script setup>
/**
 * Rare UI's ScrollProgress, mounted once per page.
 *
 * It floats at the bottom of the viewport, shows reading progress and lists the
 * page sections, so it also works as a jump menu on long pages.
 */
import { computed } from "vue";
import { useData } from "vitepress";
import AstryxIsland from "./AstryxIsland.vue";

const { page } = useData();
const loadScrollProgress = () => import("../rareui/scroll-progress.tsx");

const sections = computed(() =>
  (page.value.headers || [])
    .filter((header) => header.level <= 3)
    .map((header) => ({ id: header.slug, label: header.title }))
);

const islandProps = computed(() => ({ sections: sections.value, offset: 120 }));
</script>

<template>
  <AstryxIsland :load="loadScrollProgress" export-name="ScrollProgress" :props="islandProps" />
</template>
