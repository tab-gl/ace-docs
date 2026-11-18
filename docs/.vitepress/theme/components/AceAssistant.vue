<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vitepress";
import { createSseParser } from "../lib/sse.js";

const route = useRoute();

const open = ref(false);
const input = ref("");
const messages = ref([]);
const streaming = ref(false);
const mode = ref("");
const statusText = ref("");
const panel = ref(null);
const log = ref(null);
const inputEl = ref(null);
const launcher = ref(null);

let controller = null;
let indexPromise = null;

const FALLBACK_SUGGESTIONS = [
  "How do I install the Ace ID SDK?",
  "Which fonts are available in Typace?",
  "How do I authenticate the Ace ID CLI?"
];

const pageSuggestions = ref([]);
const hasConversation = computed(() => messages.value.length > 0);

/* ---------------------------------------------------------------- rendering */

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderInline(line) {
  return line
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[(\d{1,2})\]/g, '<span class="ace-assistant__cite">[$1]</span>');
}

function renderProse(source) {
  let html = "";
  for (const raw of source.split(/\n{2,}/)) {
    const block = raw.trim();
    if (!block) continue;
    const lines = block.split("\n");
    if (lines.every((line) => /^\s*[-*]\s+/.test(line))) {
      html += `<ul>${lines
        .map((line) => `<li>${renderInline(line.replace(/^\s*[-*]\s+/, ""))}</li>`)
        .join("")}</ul>`;
    } else {
      html += `<p>${lines.map(renderInline).join("<br>")}</p>`;
    }
  }
  return html;
}

/** Deliberately small Markdown subset: paragraphs, lists, code, bold, [n]. */
function renderMarkdown(text) {
  const escaped = escapeHtml(text || "");
  const parts = escaped.split("```");
  let html = "";
  parts.forEach((part, position) => {
    if (position % 2 === 1) {
      const body = part.replace(/^[A-Za-z0-9+#._-]*\n/, "").replace(/\n$/, "");
      html += `<pre class="ace-assistant__code"><code>${body}</code></pre>`;
      return;
    }
    html += renderProse(part);
  });
  return html;
}

/* ------------------------------------------------------------------- suggest */

async function loadIndex() {
  if (!indexPromise) {
    indexPromise = fetch("/assistant-index.json")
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

const suggestions = computed(() =>
  pageSuggestions.value.length
    ? pageSuggestions.value
    : FALLBACK_SUGGESTIONS.map((question) => ({ label: question, question }))
);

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
  const reply = { role: "assistant", content: "", sources: [], error: false };
  messages.value.push(reply);
  const replyIndex = messages.value.length - 1;
  streaming.value = true;
  statusText.value = "Getting an answer.";
  scrollToBottom();

  controller = new AbortController();

  try {
    const response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question, page: route.path, history }),
      signal: controller.signal
    });

    if (!response.ok || !response.body) {
      throw new Error(
        response.status === 404 || response.status === 503
          ? "The assistant is not enabled on this deployment yet."
          : "The assistant could not answer that right now."
      );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    const handleEvent = (event, payload) => {
      if (event === "meta") {
        messages.value[replyIndex].sources = payload.sources || [];
        mode.value = payload.mode || "";
      } else if (event === "delta") {
        messages.value[replyIndex].content += payload.text || "";
        scrollToBottom();
      } else if (event === "error") {
        messages.value[replyIndex].error = true;
        messages.value[replyIndex].content +=
          (messages.value[replyIndex].content ? "\n\n" : "") + (payload.message || "Something went wrong.");
      }
    };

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
      if (!messages.value[replyIndex].content) {
        messages.value[replyIndex].content = "Stopped.";
      }
    } else {
      messages.value[replyIndex].error = true;
      messages.value[replyIndex].content = error.message;
    }
  } finally {
    streaming.value = false;
    controller = null;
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
  statusText.value = "";
}

/* -------------------------------------------------------------------- chrome */

function scrollToBottom() {
  nextTick(() => {
    if (log.value) log.value.scrollTop = log.value.scrollHeight;
  });
}

function toggle() {
  open.value = !open.value;
}

function close() {
  open.value = false;
  nextTick(() => launcher.value?.focus?.());
}

function focusableInPanel() {
  if (!panel.value) return [];
  return Array.from(
    panel.value.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((element) => element.offsetWidth > 0 || element.offsetHeight > 0 || element === document.activeElement);
}

/** Keeps Tab inside the panel while it is open. */
function onPanelKeydown(event) {
  if (event.key !== "Tab") return;
  const items = focusableInPanel();
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function onKeydown(event) {
  if (event.key === "Escape" && open.value) {
    event.stopPropagation();
    close();
  }
}

watch(open, (value) => {
  if (value) {
    refreshSuggestions();
    nextTick(() => inputEl.value?.focus?.());
  }
});

watch(
  () => route.path,
  () => {
    if (open.value) refreshSuggestions();
  }
);

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
  refreshSuggestions();
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
  stop();
});
</script>

<template>
  <div class="ace-assistant">
    <button
      ref="launcher"
      type="button"
      class="ace-assistant__launcher"
      :aria-expanded="open"
      aria-controls="ace-assistant-panel"
      :aria-label="open ? 'Close ACE Assistant' : 'Ask ACE Assistant about these docs'"
      @click="toggle"
    >
      <svg v-if="!open" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.4A.9.9 0 0 1 4.4 18.7V16A2.5 2.5 0 0 1 4 14.4Z"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linejoin="round"
        />
        <circle cx="9" cy="9.5" r="1.1" fill="currentColor" />
        <circle cx="12.5" cy="9.5" r="1.1" fill="currentColor" />
        <circle cx="16" cy="9.5" r="1.1" fill="currentColor" />
      </svg>
      <svg v-else viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
      </svg>
      <span class="ace-assistant__launcher-label">Ask docs</span>
    </button>

    <section
      v-if="open"
      id="ace-assistant-panel"
      ref="panel"
      class="ace-assistant__panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ace-assistant-title"
      @keydown="onPanelKeydown"
    >
      <header class="ace-assistant__header">
        <div>
          <p id="ace-assistant-title" class="ace-assistant__title">ACE Assistant</p>
          <p class="ace-assistant__subtitle">
            {{ mode === "docs-only" ? "Answers quoted from the docs" : "Grounded in ACE-DOCS" }}
          </p>
        </div>
        <div class="ace-assistant__actions">
          <button v-if="hasConversation" type="button" class="ace-assistant__ghost" @click="reset">
            New
          </button>
          <button type="button" class="ace-assistant__ghost" aria-label="Close assistant" @click="close">
            Close
          </button>
        </div>
      </header>

      <div ref="log" class="ace-assistant__log" :aria-busy="streaming">
        <div v-if="!hasConversation" class="ace-assistant__empty">
          <p>Ask about Typace, Ace ID SDK, Ace ID CLI or these documentation pages.</p>
          <ul class="ace-assistant__suggestions">
            <li v-for="item in suggestions" :key="item.label">
              <button type="button" @click="ask(item.question)">{{ item.label }}</button>
            </li>
          </ul>
        </div>

        <article
          v-for="(message, position) in messages"
          :key="position"
          class="ace-assistant__message"
          :class="[`ace-assistant__message--${message.role}`, { 'is-error': message.error }]"
        >
          <p class="ace-assistant__role">{{ message.role === "user" ? "You" : "ACE Assistant" }}</p>
          <div
            v-if="message.role === 'assistant'"
            class="ace-assistant__body"
            v-html="renderMarkdown(message.content)"
          />
          <p v-else class="ace-assistant__body">{{ message.content }}</p>

          <ol
            v-if="message.sources && message.sources.length"
            class="ace-assistant__sources"
            aria-label="Sources for this answer"
          >
            <li v-for="source in message.sources" :key="source.n">
              <a :href="source.url">
                <span class="ace-assistant__source-index">[{{ source.n }}]</span>
                {{ source.title }} › {{ source.heading }}
              </a>
            </li>
          </ol>
        </article>
      </div>

      <form class="ace-assistant__composer" @submit.prevent="submit">
        <label class="ace-assistant__label" for="ace-assistant-input">Ask a question</label>
        <div class="ace-assistant__field">
          <input
            id="ace-assistant-input"
            ref="inputEl"
            v-model="input"
            type="text"
            autocomplete="off"
            placeholder="How do I refresh a session?"
            :disabled="streaming"
          />
          <button v-if="streaming" type="button" class="ace-assistant__send" @click="stop">Stop</button>
          <button v-else type="submit" class="ace-assistant__send" :disabled="!input.trim()">Ask</button>
        </div>
        <p class="ace-assistant__hint">
          Documentation answers only. Check linked pages before shipping.
        </p>
      </form>

      <p class="ace-assistant__status" role="status" aria-live="polite">{{ statusText }}</p>
    </section>
  </div>
</template>
