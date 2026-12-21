<script setup>
/**
 * FAQ sections, rendered by Astryx's CollapsibleGroup.
 *
 * The Markdown stays a plain `## Frequently asked questions` + `### question`
 * list, so the FAQPage structured data and the no-JS page are untouched. On mount
 * the section is grouped into a hidden native block and the Astryx accordion is
 * portalled in its place, one root for every question on the page.
 */
import { onBeforeUnmount, onMounted, watch } from "vue";
import { useRoute } from "vitepress";
import { createElement } from "react";
import { createIslandRoot } from "../lib/react-islands.js";

const route = useRoute();
const FAQ_TITLE = /^(frequently asked questions|faq|questions)$/i;

let island = null;
let Collapsible = null;
let CollapsibleGroup = null;

function isFaqHeading(node) {
  return node?.tagName === "H2" && FAQ_TITLE.test(node.textContent.replace(/​/g, "").trim());
}

function collect() {
  const entries = [];
  document.querySelectorAll(".vp-doc").forEach((doc) => {
    if (doc.dataset.astryxFaq === "true") return;
    const heading = [...doc.querySelectorAll("h2")].find(isFaqHeading);
    if (!heading) return;

    const native = document.createElement("div");
    native.className = "faq-native";
    heading.after(native);

    const items = [];
    let node = native.nextElementSibling;
    while (node && node.tagName !== "H2") {
      const next = node.nextElementSibling;
      if (node.tagName === "H3") {
        const id = node.id || "";
        const question = node.textContent.replace(/​/g, "").trim();
        const answers = [];
        let sibling = next;
        while (sibling && sibling.tagName !== "H3" && sibling.tagName !== "H2") {
          answers.push(sibling);
          sibling = sibling.nextElementSibling;
        }
        items.push({ id, question, answers });
        // The originals are moved into the hidden native block: the accordion is
        // the visible copy, and the Markdown stays in the DOM for crawlers.
        native.append(node, ...answers);
        node = sibling;
        continue;
      }
      native.append(node);
      node = next;
    }

    // The hidden native block keeps the Markdown in the DOM; CSS hides it.
    heading.after(native);

    const mount = document.createElement("div");
    mount.className = "faq-astryx";
    heading.after(mount);
    doc.dataset.astryxFaq = "true";

    const children = items.map((item, index) => {
      const body = document.createElement("div");
      body.className = "faq-answer";
      item.answers.forEach((answer) => body.append(answer));

      return createElement(
        Collapsible,
        {
          key: item.id || index,
          id: item.id || undefined,
          trigger: item.question,
          defaultIsOpen: index === 0,
          value: item.id || `faq-${index}`,
          chevronPosition: "end"
        },
        createElement("div", { dangerouslySetInnerHTML: { __html: body.innerHTML } })
      );
    });

    entries.push({
      node: mount,
      element: createElement(
        CollapsibleGroup,
        { type: "single", defaultValue: items[0]?.id || "faq-0", hasDividers: true },
        children
      )
    });
  });
  return entries;
}

async function run() {
  if (typeof document === "undefined") return;
  if (!Collapsible) {
    const module = await import("@astryxdesign/core/Collapsible");
    Collapsible = module.Collapsible;
    CollapsibleGroup = module.CollapsibleGroup;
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
