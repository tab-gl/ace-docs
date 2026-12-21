<script setup>
/**
 * Turns the "Frequently asked questions" section of a page into an accordion.
 *
 * The Markdown stays a plain `## Frequently asked questions` + `### question`
 * list, so the FAQPage structured data still comes from the source, headings keep
 * their anchors, and the content is readable without JavaScript. This component
 * only groups each answer under its question and makes the question a toggle.
 */
import { onMounted, watch } from "vue";
import { useRoute } from "vitepress";

const route = useRoute();
const FAQ_TITLE = /^(frequently asked questions|faq|questions)$/i;

function isFaqHeading(node) {
  return node?.tagName === "H2" && FAQ_TITLE.test(node.textContent.replace(/​/g, "").trim());
}

function enhance(doc) {
  const faqHeading = [...doc.querySelectorAll("h2")].find(isFaqHeading);
  if (!faqHeading) return;

  // Collect the questions that belong to this section (up to the next H2).
  const questions = [];
  for (let node = faqHeading.nextElementSibling; node && node.tagName !== "H2"; node = node.nextElementSibling) {
    if (node.tagName === "H3" && !node.closest(".faq-item")) questions.push(node);
  }
  if (!questions.length) return;

  for (const heading of questions) {
    const body = document.createElement("div");
    body.className = "faq-body";
    const inner = document.createElement("div");
    inner.className = "faq-inner";
    body.append(inner);

    // Move everything between this question and the next one into the body.
    let node = heading.nextElementSibling;
    while (node && node.tagName !== "H3" && node.tagName !== "H2") {
      const next = node.nextElementSibling;
      inner.append(node);
      node = next;
    }

    const item = document.createElement("div");
    item.className = "faq-item";
    heading.replaceWith(item);
    item.append(heading, body);

    heading.classList.add("faq-question");
    heading.setAttribute("role", "button");
    heading.setAttribute("tabindex", "0");
    heading.setAttribute("aria-expanded", "false");

    const toggle = () => {
      const open = item.classList.toggle("is-open");
      heading.setAttribute("aria-expanded", open ? "true" : "false");
    };

    heading.addEventListener("click", (event) => {
      // The permalink anchor stays a link, not a toggle.
      if (event.target.closest?.(".header-anchor")) return;
      toggle();
    });
    heading.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      toggle();
    });
  }

  // The first answer is open, so the section never looks empty.
  const first = doc.querySelector(".faq-item");
  first?.classList.add("is-open");
  first?.querySelector(".faq-question")?.setAttribute("aria-expanded", "true");
}

function run() {
  if (typeof document === "undefined") return;
  document.querySelectorAll(".vp-doc").forEach((doc) => {
    if (doc.querySelector(".faq-item")) return;
    enhance(doc);
  });
}

onMounted(() => {
  run();
  // VitePress hydrates the page content after mount; one more pass covers it.
  setTimeout(run, 120);
});

watch(() => route.path, () => setTimeout(run, 120));

</script>

<template>
  <span hidden />
</template>
