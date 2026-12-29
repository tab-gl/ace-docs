<script setup>
/**
 * Rare UI's RailToc, mounted in the aside.
 *
 * VitePress still owns the headings; this only replaces how they are listed. The
 * built-in outline is hidden (a11y: it is the same set of links, rendered by the
 * component below), and the component tracks the active section itself.
 */
import { computed, onMounted, ref } from "vue";
import { useData } from "vitepress";
import AstryxIsland from "./AstryxIsland.vue";

const { page } = useData();

const loadRailToc = () => import("../rareui/rail-toc.tsx");

// VitePress fills page.headers after hydration, so the rail also reads the
// rendered headings as a fallback; the island re-renders when either arrives.
const domItems = ref([]);

function fromHeaders(headers) {
  const out = [];
  const walk = (list) => {
    for (const header of list || []) {
      // The same depth the DOM fallback reads: h2 and h3 only.
      if (header.level <= 3) out.push({ id: header.slug, label: header.title, depth: header.level });
      if (header.children?.length) walk(header.children);
    }
  };
  walk(headers);
  return out;
}

const items = computed(() => {
  const fromPage = fromHeaders(page.value.headers);
  return fromPage.length ? fromPage : domItems.value;
});

onMounted(() => {
  domItems.value = [...document.querySelectorAll(".vp-doc h2[id], .vp-doc h3[id]")].map((heading) => ({
    id: heading.id,
    label: heading.textContent.replace(/​/g, "").trim(),
    depth: Number(heading.tagName.slice(1))
  }));
});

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
