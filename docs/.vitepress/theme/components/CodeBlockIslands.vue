<script setup>
/**
 * Code blocks, rendered by Rare UI's CodeBlock.
 *
 * VitePress keeps owning the Markdown: the server still emits `<pre><code>` for
 * crawlers and for readers without JavaScript. Once mounted, each block gets a
 * Rare UI CodeBlock portalled over it (one React root for the page), and the
 * original `<pre>` is hidden only after React has committed.
 */
import { onBeforeUnmount, onMounted, watch } from "vue";
import { useRoute } from "vitepress";
import { createElement, useEffect } from "react";
import { createIslandRoot } from "../lib/react-islands.js";

const route = useRoute();
let island = null;
let CodeBlock = null;

function collect() {
  const entries = [];
  document.querySelectorAll('.vp-doc div[class*="language-"]').forEach((block) => {
    if (block.dataset.rareCode === "true") return;
    block.dataset.rareCode = "true";

    const pre = block.querySelector("pre");
    const code = pre?.querySelector("code");
    if (!pre || !code) return;

    const language = block.querySelector(".lang")?.textContent?.trim() || "";
    const mount = document.createElement("div");
    mount.className = "rare-codeblock";
    block.insertBefore(mount, pre);

    const surface = createElement(CodeBlock, {
      code: code.textContent.replace(/\n$/, ""),
      language: language || undefined,
      showFrame: true,
      showHeader: true
    });
    const Island = () => {
      useEffect(() => {
        block.classList.add("is-rare-code");
      }, []);
      return surface;
    };

    entries.push({ node: mount, element: createElement(Island) });
  });
  return entries;
}

async function run() {
  if (typeof document === "undefined") return;
  if (!CodeBlock) {
    const module = await import("../rareui/code-block.tsx");
    CodeBlock = module.CodeBlock;
  }
  island ??= createIslandRoot();
  const entries = collect();
  if (entries.length) island.render(entries);
}

onMounted(() => {
  run();
  setTimeout(run, 150);
});

watch(() => route.path, () => setTimeout(run, 150));

onBeforeUnmount(() => {
  island?.unmount();
  island = null;
});
</script>

<template>
  <span hidden />
</template>
