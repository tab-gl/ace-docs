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

const { page, route } = useData();
const loadScrollProgress = () => import("../rareui/scroll-progress.tsx");

// page.headers holds the headings only when markdown.headers is on and the page
// data carries them; the rendered headings are the fallback, so the pill still
// names its sections and opens the jump list when the headers are missing.
const domSections = ref([]);

function fromHeaders(headers) {
  const out = [];
  const walk = (list) => {
    for (const header of list || []) {
      if (header.level <= 3) out.push({ id: header.slug, label: header.title });
      if (header.children?.length) walk(header.children);
    }
  };
  walk(headers);
  return out;
}

function readHeadings() {
  domSections.value = [...document.querySelectorAll(".vp-doc h2[id], .vp-doc h3[id]")].map(
    (heading) => ({
      id: heading.id,
      label: heading.textContent.replace(/\u200b/g, "").trim()
    })
  );
}

const sections = computed(() => {
  const fromPage = fromHeaders(page.value.headers);
  return fromPage.length ? fromPage : domSections.value;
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
