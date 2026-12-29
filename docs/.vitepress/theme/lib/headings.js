import { computed, onBeforeUnmount, onMounted, ref } from "vue";

/**
 * The entries of a page's table of contents: its h2 and h3 headings.
 *
 * page.headers is the list VitePress builds from the Markdown (markdown.headers
 * in config.js); the rendered headings are the fallback. A heading the page has
 * hidden is left out: the FAQ island moves its questions into a hidden native
 * block, so their ids point at an element that is not on screen, which would
 * pin the rail, the mobile list and the reading pill to the last question.
 */

/** Headings currently on screen, read from the rendered page. */
export function headingsFromDom() {
  return [...document.querySelectorAll(".vp-doc h2[id], .vp-doc h3[id]")]
    .filter((heading) => heading.getClientRects().length > 0)
    .map((heading) => ({
      id: heading.id,
      label: heading.textContent.replace(/\u200b/g, "").trim(),
      depth: Number(heading.tagName.slice(1))
    }));
}

/** The same list from VitePress's page headers, which are a tree (h2 with h3 children). */
export function headingsFromPage(headers) {
  const out = [];
  const walk = (list) => {
    for (const header of list || []) {
      if (header.level <= 3 && isShown(header.slug)) {
        out.push({ id: header.slug, label: header.title, depth: header.level });
      }
      if (header.children?.length) walk(header.children);
    }
  };
  walk(headers);
  return out;
}

// A heading not rendered yet (before the page hydrates, or on the server) is
// kept; one that is in the DOM but has no box is hidden, so it is dropped.
function isShown(slug) {
  if (typeof document === "undefined") return true;
  const el = document.getElementById(slug);
  return !el || el.getClientRects().length > 0;
}

function signature(items) {
  return items.map((item) => `${item.depth}|${item.id}|${item.label}`).join("\n");
}

// The page's content changes under us: a route swap, or an island hiding a
// heading (the FAQ island moves its questions into the hidden native block).
function observe(read) {
  if (typeof MutationObserver === "undefined") return () => {};
  let timer;
  const observer = new MutationObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(read, 150);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  return () => {
    clearTimeout(timer);
    observer.disconnect();
  };
}

/** The page's headings, kept current: the rail, the mobile list and the reading pill all read this. */
export function useHeadings(page) {
  const domItems = ref([]);

  function read() {
    const next = headingsFromDom();
    if (signature(next) !== signature(domItems.value)) domItems.value = next;
  }

  let stop;
  onMounted(() => {
    read();
    stop = observe(read);
  });
  onBeforeUnmount(() => stop?.());

  return computed(() => {
    // Reading domItems here makes the list re-run when the headings are re-read.
    const dom = domItems.value;
    const fromPage = headingsFromPage(page.value.headers);
    return fromPage.length ? fromPage : dom;
  });
}
