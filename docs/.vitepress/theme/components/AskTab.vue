<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, withBase } from "vitepress";
import { useLocalStorage, useThrottleFn } from "@vueuse/core";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger
} from "reka-ui";
import { createSseParser } from "../lib/sse.js";

const route = useRoute();

const FALLBACK_SUGGESTIONS = [
  "How do I install the Ace ID SDK?",
  "Which fonts are available in Typace?",
  "How do I authenticate the Ace ID CLI?"
];

const open = ref(false);

// The launcher is a pill while the reader is at the top or scrolling up, and
// shrinks to its icon while they scroll down, so it never hides content.
const collapsed = ref(false);
let lastScrollY = 0;
let scrollFrame = 0;

function updateCollapsed() {
  scrollFrame = 0;
  const y = window.scrollY;
  const delta = y - lastScrollY;
  if (y < 80) collapsed.value = false;
  else if (delta > 6) collapsed.value = true;
  else if (delta < -6) collapsed.value = false;
  lastScrollY = y;
}

function onScroll() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateCollapsed);
}

onMounted(() => {
  lastScrollY = window.scrollY;
  window.addEventListener("scroll", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  if (scrollFrame) cancelAnimationFrame(scrollFrame);
});
const input = ref("");
const streaming = ref(false);
const statusText = ref("");
const mode = ref("");
const pageSuggestions = ref([]);
const log = ref(null);
const inputEl = ref(null);
const logoSrc = withBase("/ask-tab.png");

// The conversation survives navigation and reloads, and "New" clears it.
const messages = useLocalStorage("ask-tab:conversation", []);

let controller = null;
let indexPromise = null;
let rendererPromise = null;

// Rendered HTML per message. markdown-it is ~47 kB gzipped, so it is imported
// on demand the first time an answer needs rendering instead of shipping with
// every page of the docs.
const rendered = ref({});

const hasConversation = computed(() => messages.value.length > 0);

const suggestions = computed(() =>
  pageSuggestions.value.length
    ? pageSuggestions.value
    : FALLBACK_SUGGESTIONS.map((question) => ({ label: question, question }))
);

/* ------------------------------------------------------------------- suggest */

async function loadIndex() {
  if (!indexPromise) {
    indexPromise = fetch(withBase("/ask-tab-index.json"))
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null);
  }
  return indexPromise;
}

async function refreshSuggestions() {
  const index = await loadIndex();
  const path = route.path.replace(/\/$/, "") || "/";
  const page = index?.pages?.find((entry) => entry.path === path);
  const chunks = index?.chunks?.filter((chunk) => chunk.path === page?.path) || [];
  const headings = [];
  for (const chunk of chunks) {
    if (chunk.level > 1 && chunk.heading && !headings.includes(chunk.heading)) {
      headings.push(chunk.heading);
    }
    if (headings.length >= 3) break;
  }
  pageSuggestions.value = headings.length
    ? headings.map((heading) => ({ label: heading, question: `Explain "${heading}" from the ${page.title} page.` }))
    : FALLBACK_SUGGESTIONS.map((question) => ({ label: question, question }));
}

/* ------------------------------------------------------------------ rendering */

async function renderMessage(index) {
  const entry = messages.value[index];
  if (!entry || entry.role !== "assistant") return;
  rendererPromise ??= import("../lib/markdown.js");
  const { renderMarkdown } = await rendererPromise;
  rendered.value = { ...rendered.value, [index]: renderMarkdown(entry.content) };
}

async function renderConversation() {
  for (const [index, entry] of messages.value.entries()) {
    if (entry.role === "assistant") await renderMessage(index);
  }
}

// Streaming sends many small deltas; re-parsing on every one would be wasted
// work, so rendering is throttled and the final pass runs when the stream ends.
const renderStreaming = useThrottleFn(() => renderMessage(messages.value.length - 1), 80, true);

/* ------------------------------------------------------------------ transport */

async function ask(rawQuestion) {
  const question = String(rawQuestion || "").trim();
  if (!question || streaming.value) return;

  open.value = true;
  input.value = "";

  const history = messages.value
    .filter((message) => !message.error && message.content)
    .slice(-6)
    .map((message) => ({ role: message.role, content: message.content }));

  messages.value.push({ role: "user", content: question, sources: [] });
  messages.value.push({ role: "assistant", content: "", sources: [], error: false });
  const replyIndex = messages.value.length - 1;
  streaming.value = true;
  statusText.value = "Getting an answer.";
  scrollToBottom();

  controller = new AbortController();

  const handleEvent = (event, payload) => {
    if (event === "meta") {
      messages.value[replyIndex].sources = payload.sources || [];
      mode.value = payload.mode || "";
    } else if (event === "delta") {
      messages.value[replyIndex].content += payload.text || "";
      renderStreaming();
      scrollToBottom();
    } else if (event === "error") {
      messages.value[replyIndex].error = true;
      messages.value[replyIndex].content +=
        (messages.value[replyIndex].content ? "\n\n" : "") + (payload.message || "Something went wrong.");
    }
  };

  try {
    const response = await fetch("/api/ask-tab", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question, page: route.path, history }),
      signal: controller.signal
    });

    if (!response.ok || !response.body) {
      throw new Error(
        response.status === 404 || response.status === 503
          ? "Ask TAB is not enabled on this deployment yet."
          : "Ask TAB could not answer that right now."
      );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const parser = createSseParser(handleEvent);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      parser.push(decoder.decode(value, { stream: true }));
    }

    // A stream can end without the blank line that closes the last event.
    parser.push(decoder.decode());
    parser.flush();

    if (!messages.value[replyIndex].content) {
      messages.value[replyIndex].error = true;
      messages.value[replyIndex].content = "No answer came back. Try asking again.";
    }
  } catch (error) {
    if (error.name === "AbortError") {
      if (!messages.value[replyIndex].content) messages.value[replyIndex].content = "Stopped.";
    } else {
      messages.value[replyIndex].error = true;
      messages.value[replyIndex].content = error.message;
    }
  } finally {
    streaming.value = false;
    controller = null;
    await renderMessage(replyIndex);
    const sources = messages.value[replyIndex].sources.length;
    statusText.value = messages.value[replyIndex].error
      ? "The answer could not be completed."
      : `Answer ready. ${sources} source${sources === 1 ? "" : "s"} listed.`;
    scrollToBottom();
  }
}

function stop() {
  if (controller) controller.abort();
}

function submit() {
  ask(input.value);
}

function reset() {
  stop();
  messages.value = [];
  rendered.value = {};
  statusText.value = "";
}

/* -------------------------------------------------------------------- chrome */

function scrollToBottom() {
  nextTick(() => {
    if (log.value) log.value.scrollTop = log.value.scrollHeight;
  });
}

/** Radix moves focus into the dialog; the composer is where it belongs. */
function focusComposer(event) {
  event.preventDefault();
  nextTick(() => inputEl.value?.focus?.());
}

watch(open, (value) => {
  if (value) {
    refreshSuggestions();
    if (hasConversation.value) renderConversation();
    nextTick(() => inputEl.value?.focus?.());
  }
});

watch(
  () => route.path,
  () => {
    if (open.value) refreshSuggestions();
  }
);

refreshSuggestions();
</script>

<template>
  <div class="ask-tab">
  <DialogRoot :open="open" :modal="false" @update:open="open = $event">
    <DialogTrigger as-child>
      <button
        type="button"
        class="ask-tab__launcher"
        :class="{ 'is-collapsed': collapsed && !open }"
        :aria-label="open ? 'Close Ask TAB' : 'Ask TAB about these docs'"
      >
        <img
          class="ask-tab__launcher-logo"
          :src="logoSrc"
          alt=""
          width="22"
          height="22"
          aria-hidden="true"
          decoding="async"
        />
        <span class="ask-tab__launcher-label">{{ open ? "Close" : "Ask TAB" }}</span>
      </button>
    </DialogTrigger>

    <DialogPortal>
      <DialogContent
        class="ask-tab__panel"
        @open-auto-focus="focusComposer"
        @interact-outside.prevent
      >
        <header class="ask-tab__header">
          <div class="ask-tab__identity">
            <img class="ask-tab__logo" :src="logoSrc" alt="" width="34" height="34" aria-hidden="true" />
            <div>
              <DialogTitle class="ask-tab__title">Ask TAB</DialogTitle>
              <DialogDescription class="ask-tab__subtitle">
                {{ mode === "docs-only" ? "Answers quoted from the docs" : "Grounded in ACE-DOCS" }}
              </DialogDescription>
            </div>
          </div>
          <div class="ask-tab__actions">
            <button v-if="hasConversation" type="button" class="ask-tab__ghost" @click="reset">
              New
            </button>
            <DialogClose as-child>
              <button type="button" class="ask-tab__ghost" aria-label="Close Ask TAB">Close</button>
            </DialogClose>
          </div>
        </header>

        <div ref="log" class="ask-tab__log" :aria-busy="streaming">
          <div v-if="!hasConversation" class="ask-tab__empty">
            <p>Ask about Typace, Ace ID SDK, Ace ID CLI or these documentation pages.</p>
            <ul class="ask-tab__suggestions">
              <li v-for="item in suggestions" :key="item.label">
                <button type="button" @click="ask(item.question)">{{ item.label }}</button>
              </li>
            </ul>
          </div>

          <article
            v-for="(message, position) in messages"
            :key="position"
            class="ask-tab__message"
            :class="[`ask-tab__message--${message.role}`, { 'is-error': message.error }]"
          >
            <p class="ask-tab__role">{{ message.role === "user" ? "You" : "Ask TAB" }}</p>
            <div
              v-if="message.role === 'assistant'"
              class="ask-tab__body"
              v-html="rendered[position] || ''"
            />
            <p v-else class="ask-tab__body">{{ message.content }}</p>

            <ol
              v-if="message.sources && message.sources.length"
              class="ask-tab__sources"
              aria-label="Sources for this answer"
            >
              <li v-for="source in message.sources" :key="source.n">
                <a :href="source.url">
                  <span class="ask-tab__source-index">[{{ source.n }}]</span>
                  {{ source.title }} › {{ source.heading }}
                </a>
              </li>
            </ol>
          </article>
        </div>

        <form class="ask-tab__composer" @submit.prevent="submit">
          <label class="ask-tab__label" for="ask-tab-input">Ask a question</label>
          <div class="ask-tab__field">
            <input
              id="ask-tab-input"
              ref="inputEl"
              v-model="input"
              type="text"
              autocomplete="off"
              placeholder="How do I refresh a session?"
              :disabled="streaming"
            />
            <button v-if="streaming" type="button" class="ask-tab__send" @click="stop">Stop</button>
            <button v-else type="submit" class="ask-tab__send" :disabled="!input.trim()">Ask</button>
          </div>
          <p class="ask-tab__hint">Documentation answers only. Check linked pages before shipping.</p>
        </form>

        <p class="ask-tab__status" role="status" aria-live="polite">{{ statusText }}</p>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
  </div>
</template>
