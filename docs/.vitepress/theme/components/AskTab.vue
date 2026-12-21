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
import { isEventStreamResponse, isMissingEndpointResponse, streamFromIndex } from "../lib/local-fallback.js";
import { copyText } from "../lib/clipboard.js";
import { sourceIdentity } from "../lib/sources.js";
import CopyMarkdownButton from "./CopyMarkdownButton.vue";
import FluidOrb from "./FluidOrb.vue";
import SuggestionCards from "./SuggestionCards.vue";
import SolarIcon from "./SolarIcon.vue";

const route = useRoute();

// Icebreakers are questions, not topics: each one is something the docs can
// actually answer, so the first tap produces a real reply instead of a tour.
const FALLBACK_SUGGESTIONS = [
  {
    label: "What is Ace ID?",
    question: "What is Ace ID, and what can I do with it?"
  },
  {
    label: "Add sign-in to my app",
    question: "How do I add Ace ID sign-in to my app?"
  },
  {
    label: "Install the CLI",
    question: "How do I install the Ace ID CLI and sign in?"
  }
];

const VOICE_ERRORS = {
  "not-allowed": "Microphone access was refused.",
  "service-not-allowed": "Voice input is blocked on this device.",
  "audio-capture": "No microphone was found.",
  network: "Voice input needs a network connection.",
  "no-speech": "No speech was heard. Try again."
};

const MAX_COMPOSER_HEIGHT = 160;
const INTERACTIVE_TARGET = "button, a, input, textarea, select, [role='button']";

const open = ref(false);
const isTouchDevice = ref(false);

/* ---------------------------------------------------------- launcher scroll */

// The launcher is a pill while the reader is at the top or scrolling up, and
// shrinks to its icon while they scroll down, so it never hides content.
const collapsed = ref(false);
const sidebarOpen = ref(false);
let sidebarObserver = null;
let lastScrollY = 0;
let scrollFrame = 0;

function updateSidebarState() {
  const isMobile = window.matchMedia("(max-width: 960px)").matches;
  sidebarOpen.value = isMobile && Boolean(document.querySelector(".VPSidebar.open, .VPSidebar.is-open"));
}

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

/* ------------------------------------------------------------ sheet gesture */

// On small screens the panel is a bottom sheet with native-feeling gestures:
// - Dragging the grabber or header down dismisses (or collapses from expanded).
// - Dragging the grabber or header up expands the sheet to full height.
// - Pulling down from the top of the message log (scrollTop === 0) also drags
//   to collapse/dismiss without blocking normal scrolling or source-rail swipes.
const dragOffset = ref(0);
const dragging = ref(false);
const expanded = ref(false);
let gesture = null;

function isSheetViewport() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;
}

function beginSheetGesture(event, source) {
  if (!isSheetViewport()) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;
  if (source === "header" && event.target?.closest?.(INTERACTIVE_TARGET)) return;
  if (source === "log") {
    if (!log.value || log.value.scrollTop > 0) return;
    if (event.target?.closest?.(".ask-tab__source-rail, pre, .ask-tab__table-wrap")) return;
  }

  gesture = {
    source,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    lastY: event.clientY,
    lastTime: performance.now(),
    velocity: 0,
    locked: source === "grabber"
  };

  if (source === "grabber") {
    dragging.value = true;
    event.currentTarget?.setPointerCapture?.(event.pointerId);
  }
}

function moveSheetGesture(event) {
  if (!gesture || event.pointerId !== gesture.pointerId) return;

  const dx = event.clientX - gesture.startX;
  const dy = event.clientY - gesture.startY;

  if (!gesture.locked) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    // Let horizontal swipes (e.g. source cards) or upward log scrolling win.
    if (Math.abs(dx) > Math.abs(dy)) {
      gesture = null;
      return;
    }
    if (gesture.source === "log") {
      if (dy <= 0 || (log.value && log.value.scrollTop > 0)) {
        gesture = null;
        return;
      }
    }
    gesture.locked = true;
    dragging.value = true;
    event.currentTarget?.setPointerCapture?.(event.pointerId);
  }

  const now = performance.now();
  const dt = Math.max(now - gesture.lastTime, 1);
  gesture.velocity = (event.clientY - gesture.lastY) / dt;
  gesture.lastY = event.clientY;
  gesture.lastTime = now;

  if (dy >= 0) {
    dragOffset.value = dy;
  } else if (gesture.source !== "log") {
    // Upward drag: smooth travel toward expanded height, or rubber-band when already expanded.
    dragOffset.value = expanded.value ? Math.max(-28, dy * 0.22) : Math.max(-110, dy * 0.65);
  } else {
    dragOffset.value = 0;
  }
}

function endSheetGesture(event) {
  if (!gesture || (event && event.pointerId !== gesture.pointerId)) return;

  const wasLocked = gesture.locked;
  const distance = dragOffset.value;
  const velocity = gesture.velocity;
  const source = gesture.source;

  gesture = null;
  dragging.value = false;

  if (!wasLocked) {
    dragOffset.value = 0;
    return;
  }

  const downFlick = distance > 36 && velocity > 0.55;
  const hardDownFlick = distance > 80 && velocity > 1.05;
  const upFlick = distance < -28 && velocity < -0.45;

  if (distance > 120 || downFlick) {
    if (expanded.value && distance < 220 && !hardDownFlick) {
      expanded.value = false;
      dragOffset.value = 0;
    } else {
      open.value = false;
    }
  } else if (source !== "log" && !expanded.value && (distance < -56 || upFlick)) {
    expanded.value = true;
    dragOffset.value = 0;
  } else {
    dragOffset.value = 0;
  }
}

// Touch fallback for log pull-down on mobile browsers that start native scroll
// before pointermove can capture a downward pull from scrollTop === 0.
let touchPull = null;

function onLogTouchStart(event) {
  if (!isSheetViewport() || event.touches.length !== 1) return;
  if (!log.value || log.value.scrollTop > 0) return;
  if (event.target?.closest?.(".ask-tab__source-rail, pre, .ask-tab__table-wrap")) return;
  const touch = event.touches[0];
  touchPull = {
    startX: touch.clientX,
    startY: touch.clientY,
    lastY: touch.clientY,
    lastTime: performance.now(),
    velocity: 0,
    active: false
  };
}

function onLogTouchMove(event) {
  if (!touchPull || event.touches.length !== 1) return;
  const touch = event.touches[0];
  const dx = touch.clientX - touchPull.startX;
  const dy = touch.clientY - touchPull.startY;

  if (!touchPull.active) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    if (Math.abs(dx) > Math.abs(dy) || dy <= 0 || (log.value && log.value.scrollTop > 0)) {
      touchPull = null;
      return;
    }
    touchPull.active = true;
    dragging.value = true;
  }

  if (event.cancelable) event.preventDefault();
  const now = performance.now();
  const dt = Math.max(now - touchPull.lastTime, 1);
  touchPull.velocity = (touch.clientY - touchPull.lastY) / dt;
  touchPull.lastY = touch.clientY;
  touchPull.lastTime = now;
  dragOffset.value = Math.max(0, dy);
}

function onLogTouchEnd() {
  if (!touchPull) return;
  const wasActive = touchPull.active;
  const distance = dragOffset.value;
  const velocity = touchPull.velocity;
  touchPull = null;
  dragging.value = false;

  if (!wasActive) {
    dragOffset.value = 0;
    return;
  }

  const downFlick = distance > 36 && velocity > 0.55;
  const hardDownFlick = distance > 80 && velocity > 1.05;

  if (distance > 120 || downFlick) {
    if (expanded.value && distance < 220 && !hardDownFlick) {
      expanded.value = false;
      dragOffset.value = 0;
    } else {
      open.value = false;
    }
  } else {
    dragOffset.value = 0;
  }
}

onMounted(() => {
  lastScrollY = window.scrollY;
  window.addEventListener("scroll", onScroll, { passive: true });
  voiceSupported.value = Boolean(SpeechRecognitionAPI());
  isTouchDevice.value = window.matchMedia("(pointer: coarse)").matches;
  updateSidebarState();
  sidebarObserver = new MutationObserver(updateSidebarState);
  sidebarObserver.observe(document.documentElement, { attributes: true, childList: true, subtree: true, attributeFilter: ["class"] });
  window.addEventListener("resize", updateSidebarState, { passive: true });
  loadWebSources();
});

onBeforeUnmount(() => {
  composerObserver?.disconnect();
  sidebarObserver?.disconnect();
  window.removeEventListener("resize", updateSidebarState);
  window.removeEventListener("scroll", onScroll);
  if (scrollFrame) cancelAnimationFrame(scrollFrame);
  stopVoice(true);
  clearTimeout(copiedTimer);
});

/* ------------------------------------------------------------------- state */

const input = ref("");
const streaming = ref(false);
const statusText = ref("");
const mode = ref("");
const providerName = ref("");
const modeReason = ref("");
const pageSuggestions = ref([]);
const pageTitle = ref("");
const log = ref(null);
const composerEl = ref(null);
watch(composerEl, (el) => {
  composerObserver?.disconnect();
  composerObserver = null;
  if (!el || typeof ResizeObserver === "undefined") return;
  composerObserver = new ResizeObserver(([entry]) => {
    composerSpace.value = Math.ceil(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height) + 24;
  });
  composerObserver.observe(el);
}, { flush: "post" });
const composerSpace = ref(0);
let composerObserver = null;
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
  pageSuggestions.value.length ? pageSuggestions.value : FALLBACK_SUGGESTIONS
);

const emptyIntro = computed(() =>
  pageTitle.value
    ? `Ask about ${pageTitle.value}, or anything else in these docs.`
    : "Ask about Typace, Ace ID SDK, Ace ID CLI or these documentation pages."
);

const composerPlaceholder = computed(() =>
  pageTitle.value ? `Ask about ${pageTitle.value}` : "Ask about these docs"
);

/* ----------------------------------------------------------------- suggest */

async function loadIndex() {
  if (!indexPromise) {
    indexPromise = fetch(withBase("/ask-tab-index.json"))
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null);
  }
  return indexPromise;
}

/**
 * Turns a page heading into a question someone would actually ask, and a short
 * label for the card. "npm (any platform with Node.js)" becomes "How do I
 * install the Ace ID CLI?" rather than "Explain npm (any platform...)".
 */
const HEADING_TEMPLATES = [
  [/^(install|installation|installing|add the package|adding the package)\b/i, (t) => ({ label: "Install", question: `How do I install ${t}?` })],
  [/^(quick ?start|getting started|first steps)\b/i, (t) => ({ label: "Quick start", question: `What is the quickest way to get started with ${t}?` })],
  [/^(what you need|prerequisites?|requirements?)\b/i, (t) => ({ label: "Prerequisites", question: `What do I need before I start with ${t}?` })],
  [/^(sign ?in|signing in|log ?in|authentication)\b/i, (t) => ({ label: "Sign in", question: `How do I sign in with ${t}?` })],
  [/^(commands?|command reference|cli reference)\b/i, (t) => ({ label: "Commands", question: `Which commands does ${t} provide, and what do they do?` })],
  [/^(troubleshoot|errors?|known issues|common mistakes)\b/i, (t) => ({ label: "Fix an error", question: `What errors does ${t} raise, and how do I fix them?` })],
  [/^(config|configuration|settings|profiles?)\b/i, (t) => ({ label: "Configure", question: `How do I configure ${t}?` })],
  [/^(security|security notes|threat model)\b/i, (t) => ({ label: "Security", question: `What security guarantees does ${t} make?` })],
  [/^(migrat|upgrading|upgrade)\b/i, (t) => ({ label: "Upgrade", question: `How do I upgrade to ${t}?` })],
  [/^(api|endpoints?|requests?)\b/i, (t) => ({ label: "API", question: `Which API endpoints does ${t} expose?` })],
  [/^(deploy|deployment|hosting)\b/i, (t) => ({ label: "Deploy", question: `How do I deploy ${t}?` })],
  [/^(examples?|usage)\b/i, (t) => ({ label: "Examples", question: `Show me a working example of ${t}.` })]
];

function cleanHeading(heading = "") {
  return String(heading)
    .replace(/`/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .replace(/[\s:.—-]+$/, "")
    .trim();
}

function questionForHeading(heading, title) {
  const clean = cleanHeading(heading);
  if (!clean) return null;
  const subject = title || "this project";
  for (const [pattern, build] of HEADING_TEMPLATES) {
    if (pattern.test(clean)) return build(subject);
  }
  // A narrative heading ("Welcome, and wherefore begin?") makes a poor card:
  // keep only short, topic-like ones and let the curated list fill the rest.
  if (clean.length > 24 || /\?$/.test(clean)) return null;
  return {
    label: clean,
    question: `How does "${clean}" work in ${subject}?`
  };
}

async function refreshSuggestions() {
  const index = await loadIndex();
  const path = route.path.replace(/\/$/, "") || "/";
  const page = index?.pages?.find((entry) => entry.path === path);
  const chunks = index?.chunks?.filter((chunk) => chunk.path === page?.path) || [];
  const title = page?.title || chunks[0]?.title || "";
  pageTitle.value = title;

  const headings = [];
  for (const chunk of chunks) {
    const heading = chunk.heading || "";
    if (chunk.level > 1 && heading && !headings.some((seen) => seen.toLowerCase() === heading.toLowerCase())) {
      headings.push(heading);
    }
  }

  const cards = [];
  const seenQuestions = new Set();
  for (const heading of headings) {
    const card = questionForHeading(heading, title);
    if (!card || seenQuestions.has(card.question)) continue;
    seenQuestions.add(card.question);
    cards.push(card);
    if (cards.length === 3) break;
  }

  // Fill the remaining slots with the curated icebreakers so every page offers
  // three questions that can actually be answered.
  for (const fallback of FALLBACK_SUGGESTIONS) {
    if (cards.length === 3) break;
    if (seenQuestions.has(fallback.question)) continue;
    seenQuestions.add(fallback.question);
    cards.push(fallback);
  }

  pageSuggestions.value = cards;
}

/* --------------------------------------------------------------- rendering */

async function renderMessage(index, text) {
  const entry = messages.value[index];
  if (!entry || entry.role !== "assistant") return;
  rendererPromise ??= import("../lib/markdown.js");
  const { renderMarkdown } = await rendererPromise;
  const body = text === undefined ? entry.content : text;
  rendered.value = { ...rendered.value, [index]: renderMarkdown(body, entry.sources) };
}

async function renderConversation() {
  for (const [index, entry] of messages.value.entries()) {
    if (entry.role === "assistant") await renderMessage(index);
  }
}

// Streaming sends many small deltas; re-parsing on every one would be wasted
// work, so rendering is throttled and the final pass runs when the stream ends.
const activeIndex = ref(-1);
const renderStreaming = useThrottleFn(() => {
  if (activeIndex.value >= 0) renderMessage(activeIndex.value, streamText.value);
}, 80, true);

/* --------------------------------------------------------------- transport */

// Text of the answer being written. It stays out of the persisted conversation
// until the stream finishes: the conversation is backed by localStorage, so
// appending every frame re-serialised the whole transcript several times a
// second and made long answers stutter. One commit at the end fixes that.
const streamText = ref("");

function commitStream(replyIndex) {
  messages.value[replyIndex].content = streamText.value;
  streamText.value = "";
  renderMessage(replyIndex);
}

/** Turns a failed HTTP response from /api/ask-tab into the sentence the reader sees. */
async function describeHttpFailure(response) {
  let detail = "";
  try {
    const body = await response.clone().json();
    detail = typeof body?.error === "string" ? body.error : "";
  } catch {
    /* not JSON */
  }
  if (response.status === 429) return "Ask TAB is rate limited right now. Wait a minute and ask again.";
  if (response.status === 403) return "Ask TAB refused this request because of its origin check.";
  if (response.status === 503) return detail || "Ask TAB is switched off or its index is unavailable.";
  return detail
    ? `Ask TAB could not answer that: ${detail}.`
    : `Ask TAB could not answer that right now (HTTP ${response.status}).`;
}

/** True for a transport failure (offline, DNS, connection reset) rather than an HTTP answer. */
function isNetworkError(error) {
  return error?.name === "TypeError" || /fetch|network|load failed/i.test(error?.message || "");
}

/**
 * Docs-only answer from the static index, typed out word by word so a static
 * host still streams instead of dropping a finished paragraph on the reader.
 */
async function applyLocalFallback(replyIndex, question) {
  const index = await loadIndex();
  if (!index) return false;

  let received = false;
  for await (const event of streamFromIndex(index, question, { page: route.path })) {
    received = true;
    if (event.type === "meta") {
      messages.value[replyIndex].sources = event.sources || [];
      mode.value = event.mode || "docs-only";
    } else if (event.type === "delta") {
      streamText.value += event.text;
      renderStreaming();
      scrollToBottom();
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  }

  if (received) commitStream(replyIndex);
  return received;
}

async function ask(rawQuestion) {
  const question = String(rawQuestion || "").trim();
  if (!question || streaming.value) return;

  stopVoice();
  open.value = true;
  input.value = "";
  nextTick(autoGrow);

  const history = messages.value
    .filter((message) => !message.error && message.content)
    .slice(-6)
    .map((message) => ({ role: message.role, content: message.content }));

  messages.value.push({ role: "user", content: question, sources: [] });
  messages.value.push({ role: "assistant", content: "", sources: [], error: false });
  const replyIndex = messages.value.length - 1;
  streaming.value = true;
  activeIndex.value = replyIndex;
  streamText.value = "";
  statusText.value = "Getting an answer.";
  scrollToBottom();

  controller = new AbortController();

  let pending = "";
  let frame = 0;
  const flushPending = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (pending) streamText.value += pending;
    pending = "";
  };
  // Releases buffered text a few characters per frame, so the answer types out
  // like a chat reply even when the server sends whole sections at once.
  const pump = () => {
    if (frame) return;
    const step = () => {
      frame = 0;
      if (!pending) return;
      const take = Math.max(1, Math.ceil(pending.length / 14));
      streamText.value += pending.slice(0, take);
      pending = pending.slice(take);
      renderStreaming();
      scrollToBottom();
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  const handleEvent = (event, payload) => {
    if (event === "meta") {
      messages.value[replyIndex].sources = payload.sources || [];
      mode.value = payload.mode || "";
      providerName.value = payload.providerName || "";
      modeReason.value = payload.reason || "";
    } else if (event === "delta") {
      pending += payload.text || "";
      pump();
    } else if (event === "error") {
      flushPending();
      messages.value[replyIndex].error = true;
      streamText.value +=
        (streamText.value ? "\n\n" : "") + (payload.message || "Something went wrong.");
    }
  };

  try {
    const response = await fetch("/api/ask-tab", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question, page: route.path, history, webSources: activeWebSites.value }),
      signal: controller.signal
    });

    if (!isEventStreamResponse(response)) {
      // Only a host without the /api/ask-tab function (static hosting) falls back
      // to the local index. A 403, 429 or 5xx is the function answering, and its
      // reason has to reach the reader instead of being replaced by quotes.
      if (isMissingEndpointResponse(response)) {
        if (await applyLocalFallback(replyIndex, question)) return;
        throw new Error("Ask TAB is not enabled on this deployment yet.");
      }
      throw new Error(await describeHttpFailure(response));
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
    flushPending();

    if (!streamText.value.trim()) {
      if (!(await applyLocalFallback(replyIndex, question))) {
        messages.value[replyIndex].error = true;
        streamText.value = "No answer came back. Try asking again.";
      }
    }
  } catch (error) {
    flushPending();
    if (error.name === "AbortError") {
      if (!streamText.value) streamText.value = "Stopped.";
    } else if (isNetworkError(error) && (await applyLocalFallback(replyIndex, question))) {
      // Offline or DNS failure: the static index can still answer.
    } else {
      messages.value[replyIndex].error = true;
      streamText.value += (streamText.value ? "\n\n" : "") + error.message;
    }
  } finally {
    flushPending();
    streaming.value = false;
    controller = null;
    activeIndex.value = -1;
    // Only text still buffered here is uncommitted. A stream that already
    // committed its answer (the docs-only path) left streamText empty, so
    // assigning it unconditionally would wipe the finished answer.
    if (streamText.value && messages.value[replyIndex].content !== streamText.value) {
      messages.value[replyIndex].content = streamText.value;
    }
    streamText.value = "";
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

function onComposerKeydown(event) {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing && !isTouchDevice.value) {
    event.preventDefault();
    submit();
  }
}

function reset() {
  stop();
  stopVoice();
  messages.value = [];
  rendered.value = {};
  statusText.value = "";
  nextTick(autoGrow);
}

/* ------------------------------------------------------------ answer actions */

const copiedIndex = ref(-1);
let copiedTimer = null;

function flashCopied(position) {
  copiedIndex.value = position;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => (copiedIndex.value = -1), 1800);
}

async function copyAnswer(position) {
  const ok = await copyText(messages.value[position].content);
  if (ok) flashCopied(position);
  statusText.value = ok ? "Answer copied." : "Copy failed. Select the text and copy it.";
}

async function shareAnswer(position) {
  const { content } = messages.value[position];
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: "Ask TAB", text: content, url: window.location.href });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  await copyAnswer(position);
}

/* ------------------------------------------------------------------- voice */

// Uses the browser's speech recognition. Chrome and Android Chrome run it on
// Google's speech service. Where the API is missing the microphone is hidden.
const webSites = ref([]);
const webChoice = ref([]);
const WEB_CHOICE_KEY = "ask-tab:web-sources";
const activeWebSites = computed(() => webChoice.value.filter((site) => webSites.value.includes(site)));

let hasSavedWebChoice = false;

// Icons: docs pages use the site's own icon, GitHub pages use the owner avatar,
// anything else goes through a favicon service. A broken image falls back to the
// letter mark, so the row never shows an empty square.
const brokenIcons = ref(new Set());
const LOCAL_HOSTS = new Set(["docs.ace-base.cc", "ace-base.cc", "localhost", "127.0.0.1"]);

function hostOf(url = "") {
  try {
    return new URL(url, "https://docs.ace-base.cc").hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function faviconFor(url = "") {
  const host = hostOf(url);
  if (!host) return "";
  if (LOCAL_HOSTS.has(host)) return withBase("/icon.png");
  if (host === "github.com") {
    try {
      const owner = new URL(url, "https://docs.ace-base.cc").pathname.split("/").filter(Boolean)[0];
      if (owner) return `https://github.com/${owner}.png?size=64`;
    } catch {
      return "";
    }
    return "";
  }
  return `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(host)}`;
}

function loadWebSources() {
  try {
    const saved = JSON.parse(localStorage.getItem(WEB_CHOICE_KEY) || "null");
    if (Array.isArray(saved)) {
      hasSavedWebChoice = true;
      webChoice.value = saved.filter((site) => typeof site === "string");
    }
  } catch {
    /* storage can be blocked; the defaults below still apply */
  }
  fetch("/api/ask-tab", { method: "GET", headers: { accept: "application/json" } })
    .then((response) => (response.ok ? response.json() : null))
    .then((data) => {
      if (!Array.isArray(data?.webSources)) return;
      webSites.value = data.webSources;
      // Web search is on by default; a visitor's saved choice wins.
      if (!hasSavedWebChoice) webChoice.value = [...data.webSources];
    })
    .catch(() => {});
}

function toggleWebSite(site) {
  webChoice.value = webChoice.value.includes(site)
    ? webChoice.value.filter((item) => item !== site)
    : [...webChoice.value, site];
  try {
    localStorage.setItem(WEB_CHOICE_KEY, JSON.stringify(webChoice.value));
  } catch {
    /* ignored: the choice still applies for this session */
  }
}

const voiceSupported = ref(false);
const listening = ref(false);
let recognition = null;
let voiceBase = "";

// Voice energy for the orb: the browser fires sound/speech events, so the orb
// reacts to the room without opening a second microphone stream.
const orbLevel = ref(0);
let levelTarget = 0;
let levelFrame = 0;

function startLevelLoop() {
  if (levelFrame) return;
  const step = () => {
    const next = orbLevel.value + (levelTarget - orbLevel.value) * 0.18;
    orbLevel.value = Math.abs(next - levelTarget) < 0.01 ? levelTarget : next;
    levelFrame = requestAnimationFrame(step);
  };
  levelFrame = requestAnimationFrame(step);
}

function stopLevelLoop() {
  if (levelFrame) cancelAnimationFrame(levelFrame);
  levelFrame = 0;
  levelTarget = 0;
  orbLevel.value = 0;
}

// Real microphone level for the orb. If the browser refuses the mic, or the
// recogniser loses the audio device because of it, voice input still works: the
// recogniser's own sound events drive the level instead.
let meter = null;
let meterActive = false;
let meterRetried = false;
let voiceCancelled = false;
let autoSendTimer = 0;

async function startMeter() {
  if (!navigator.mediaDevices?.getUserMedia) return false;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return false;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const ctx = new Ctx();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.65;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    meter = { ctx, stream, analyser, data, frame: 0 };
    meterActive = true;

    const tick = () => {
      if (!meter) return;
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i += 1) {
        const value = (data[i] - 128) / 128;
        sum += value * value;
      }
      // Speech lands around 0.03–0.25 RMS; map it onto 0..1.
      const rms = Math.sqrt(sum / data.length);
      levelTarget = Math.min(1, Math.max(levelTarget * 0.55, rms * 4.5));
      meter.frame = requestAnimationFrame(tick);
    };
    tick();
    return true;
  } catch {
    stopMeter();
    return false;
  }
}

function stopMeter() {
  if (!meter) return;
  cancelAnimationFrame(meter.frame);
  meter.stream.getTracks().forEach((track) => track.stop());
  meter.ctx.close?.();
  meter = null;
  meterActive = false;
}

function cancelAutoSend() {
  if (autoSendTimer) clearTimeout(autoSendTimer);
  autoSendTimer = 0;
}

/** Sends the transcript once the speaker stops, so voice input needs one tap. */
function scheduleAutoSend(delay = 1400) {
  cancelAutoSend();
  autoSendTimer = setTimeout(() => {
    autoSendTimer = 0;
    if (!listening.value || voiceCancelled) return;
    const question = input.value.trim();
    if (!question) return;
    // We are sending: the onend handler must not send the same question again.
    voiceCancelled = true;
    stopVoice();
    ask(question);
  }, delay);
}

function SpeechRecognitionAPI() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function toggleVoice() {
  if (listening.value) {
    stopVoice();
    return;
  }
  const Recognizer = SpeechRecognitionAPI();
  if (!Recognizer) return;

  recognition = new Recognizer();
  recognition.lang = document.documentElement.lang || navigator.language || "en-US";
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  voiceBase = input.value.trim() ? `${input.value.trimEnd()} ` : "";
  recognition.onresult = (event) => {
    let transcript = "";
    for (let i = 0; i < event.results.length; i++) transcript += event.results[i][0].transcript;
    input.value = `${voiceBase}${transcript}`.trimStart();
    levelTarget = Math.min(1, Math.max(levelTarget, 0.5) + 0.12);
  };
  recognition.onsoundstart = () => {
    cancelAutoSend();
    if (!meterActive) levelTarget = 0.75;
  };
  recognition.onsoundend = () => {
    if (!meterActive) levelTarget = 0.12;
    scheduleAutoSend(1600);
  };
  recognition.onspeechstart = () => {
    cancelAutoSend();
    if (!meterActive) levelTarget = 1;
  };
  recognition.onspeechend = () => {
    if (!meterActive) levelTarget = 0.25;
    scheduleAutoSend(1200);
  };
  recognition.onerror = (event) => {
    statusText.value = VOICE_ERRORS[event.error] || "Voice input stopped.";
    // The meter took the microphone and the recogniser lost it: drop the meter
    // and try once more, so a device that cannot share the input still works.
    if (meterActive && !meterRetried && /audio-capture|not-allowed|aborted/.test(event.error || "")) {
      meterRetried = true;
      stopMeter();
      setTimeout(() => {
        if (!listening.value) toggleVoice();
      }, 300);
    }
  };
  recognition.onend = () => {
    listening.value = false;
    recognition = null;
    stopLevelLoop();
    stopMeter();
    cancelAutoSend();
    if (!voiceCancelled) {
      const question = input.value.trim();
      if (question) {
        ask(question);
        return;
      }
    }
    inputEl.value?.focus?.();
  };

  try {
    voiceCancelled = false;
    meterRetried = false;
    recognition.start();
    listening.value = true;
    startLevelLoop();
    startMeter();
    statusText.value = "Listening.";
  } catch {
    recognition = null;
    stopLevelLoop();
    stopMeter();
    statusText.value = "Voice input could not start.";
  }
}

function stopVoice(abort = false) {
  if (!recognition) return;
  const current = recognition;
  recognition = null;
  listening.value = false;
  cancelAutoSend();
  stopLevelLoop();
  stopMeter();
  if (abort) current.abort();
  else current.stop();
}

const voiceStatus = computed(() => {
  if (!listening.value) return "";
  return input.value.trim() ? "Listening — speak, then send" : "Listening…";
});

/** Leaves voice mode and puts the cursor back in the text field. */
function finishVoice() {
  voiceCancelled = true;
  stopVoice();
  nextTick(() => {
    inputEl.value?.focus?.();
    autoGrow();
  });
}

/** Sends whatever was heard so far. */
/** Removes one message from the transcript (and its rendered HTML). */
function removeMessage(index) {
  if (!messages.value[index]) return;
  messages.value.splice(index, 1);
  rendered.value = {};
  renderConversation();
  if (!messages.value.length) {
    statusText.value = "";
    mode.value = "";
  }
}

function submitVoice() {
  const question = input.value.trim();
  voiceCancelled = true;
  stopVoice();
  if (question) ask(question);
}

/* ------------------------------------------------------------------ chrome */

function scrollToBottom() {
  nextTick(() => {
    if (log.value) log.value.scrollTop = log.value.scrollHeight;
  });
}

function autoGrow() {
  const el = inputEl.value;
  if (!el) return;
  el.style.height = "auto";
  const scrollHeight = el.scrollHeight;
  const nextHeight = Math.min(scrollHeight, MAX_COMPOSER_HEIGHT);
  el.style.height = `${nextHeight}px`;
  el.style.overflowY = scrollHeight > MAX_COMPOSER_HEIGHT ? "auto" : "hidden";
}

/** Radix moves focus into the dialog; the composer is where it belongs. */
function focusComposer(event) {
  event.preventDefault();
  nextTick(() => inputEl.value?.focus?.());
}

watch(open, (value) => {
  if (value) {
    dragOffset.value = 0;
    expanded.value = false;
    refreshSuggestions();
    if (hasConversation.value) renderConversation();
    nextTick(() => {
      autoGrow();
      inputEl.value?.focus?.();
    });
  } else {
    expanded.value = false;
    stopVoice();
  }
});

watch(input, () => nextTick(autoGrow));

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
    <CopyMarkdownButton v-if="!open" fab :collapsed="sidebarOpen" />

    <DialogRoot :open="open" :modal="false" @update:open="open = $event">
      <DialogTrigger as-child>
        <button
          type="button"
          class="ask-tab__launcher"
          :class="{ 'is-collapsed': (collapsed || sidebarOpen) && !open }"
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
          :class="{ 'is-dragging': dragging, 'is-expanded': expanded }"
          :style="{ '--ask-drag': dragOffset + 'px' }"
          @open-auto-focus="focusComposer"
          @interact-outside.prevent
        >
          <div
            class="ask-tab__grabber"
            aria-hidden="true"
            @pointerdown="beginSheetGesture($event, 'grabber')"
            @pointermove="moveSheetGesture"
            @pointerup="endSheetGesture"
            @pointercancel="endSheetGesture"
          />

          <header
            class="ask-tab__header"
            @pointerdown="beginSheetGesture($event, 'header')"
            @pointermove="moveSheetGesture"
            @pointerup="endSheetGesture"
            @pointercancel="endSheetGesture"
          >
            <div class="ask-tab__identity">
              <img class="ask-tab__logo" :src="logoSrc" alt="" width="34" height="34" aria-hidden="true" />
              <div>
                <DialogTitle class="ask-tab__title">Ask TAB</DialogTitle>
                <DialogDescription class="visually-hidden">
                  {{ mode === "docs-only" ? `Documentation excerpt mode${modeReason ? ` — ${modeReason}` : ""}` : `Grounded in ACE-DOCS${providerName ? ` · ${providerName}` : ""}` }}
                </DialogDescription>
              </div>
            </div>
            <div class="ask-tab__actions">
              <button v-if="hasConversation" type="button" class="ask-tab__icon-button" aria-label="New chat" title="New chat" @click="reset">
                <SolarIcon name="new-chat" :size="18" />
              </button>
              <DialogClose as-child>
                <button type="button" class="ask-tab__icon-button" aria-label="Close Ask TAB" title="Close">
                  <SolarIcon name="close" :size="18" />
                </button>
              </DialogClose>
            </div>
          </header>

          <div
            ref="log"
            class="ask-tab__log"
            :style="{ paddingBlockEnd: composerSpace + 'px' }"
            :aria-busy="streaming"
            @touchstart.passive="onLogTouchStart"
            @touchmove="onLogTouchMove"
            @touchend="onLogTouchEnd"
            @touchcancel="onLogTouchEnd"
          >
            <div v-if="!hasConversation" class="ask-tab__empty">
              <p>{{ emptyIntro }}</p>
              <SuggestionCards :items="suggestions" @select="ask" />
              <p class="ask-tab__hint">Every answer cites the page it came from.</p>
            </div>

            <article
              v-for="(message, position) in messages"
              :key="position"
              class="ask-tab__message"
              :class="[`ask-tab__message--${message.role}`, { 'is-error': message.error }]"
            >
              <p class="ask-tab__role">
                {{ message.role === "user" ? "You" : "Ask TAB" }}
                <button
                  type="button"
                  class="ask-tab__delete"
                  :aria-label="message.role === 'user' ? 'Delete your question' : 'Delete this answer'"
                  :title="message.role === 'user' ? 'Delete your question' : 'Delete this answer'"
                  @click="removeMessage(position)"
                >
                  <SolarIcon name="trash" :size="13" />
                </button>
              </p>

              <template v-if="message.role === 'assistant'">
                <div class="ask-tab__card">
                  <div
                    v-if="streaming && position === messages.length - 1 && !message.content && !streamText"
                    class="ask-tab__typing"
                    role="img"
                    aria-label="Writing an answer"
                  >
                    <span /><span /><span />
                  </div>
                  <div
                    v-else
                    class="ask-tab__body"
                    :class="{ 'is-streaming': streaming && position === messages.length - 1 }"
                    v-html="rendered[position] || ''"
                  />

                <section
                  v-if="message.sources && message.sources.length"
                  class="ask-tab__sources"
                  aria-label="Sources for this answer"
                >
                  <button
                    type="button"
                    class="ask-tab__sources-toggle"
                    :aria-expanded="message.sourcesOpen ? 'true' : 'false'"
                    @click="message.sourcesOpen = !message.sourcesOpen"
                  >
                    <span class="ask-tab__sources-label">Sources</span>
                    <span class="ask-tab__favicons" aria-hidden="true">
                      <span
                        v-for="source in message.sources.slice(0, 4)"
                        :key="source.n"
                        class="ask-tab__favicon"
                        :data-tone="sourceIdentity(source.url).tone"
                      >
                        <img
                          v-if="faviconFor(source.url) && !brokenIcons.has(hostOf(source.url))"
                          :src="faviconFor(source.url)"
                          alt=""
                          width="20"
                          height="20"
                          loading="lazy"
                          decoding="async"
                          referrerpolicy="no-referrer"
                          @error="brokenIcons.add(hostOf(source.url))"
                        />
                        <span v-else>{{ sourceIdentity(source.url).mark }}</span>
                      </span>
                    </span>
                    <span class="ask-tab__sources-count">{{ message.sources.length }}</span>
                    <SolarIcon name="chevron-down" :size="14" class="ask-tab__sources-chevron" />
                  </button>
                  <ol v-if="message.sourcesOpen" class="ask-tab__source-rail">
                    <li v-for="source in message.sources" :key="source.n">
                      <a class="ask-tab__source" :href="source.url" target="_blank" rel="noreferrer noopener">
                        <span class="ask-tab__source-top">
                          <span class="ask-tab__source-mark" :data-tone="sourceIdentity(source.url).tone" aria-hidden="true">
                            {{ sourceIdentity(source.url).mark }}
                          </span>
                          <span class="ask-tab__source-id">
                            <span class="ask-tab__source-name">{{ sourceIdentity(source.url).name }}</span>
                            <span class="ask-tab__source-handle">{{ sourceIdentity(source.url).handle }}</span>
                          </span>
                          <span class="ask-tab__source-index">{{ source.n }}</span>
                        </span>
                        <span class="ask-tab__source-title">{{ source.title }}</span>
                        <span v-if="source.heading" class="ask-tab__source-heading">{{ source.heading }}</span>
                      </a>
                    </li>
                  </ol>
                </section>
                </div>

                <div
                  v-if="message.content && !message.error && !(streaming && position === messages.length - 1)"
                  class="ask-tab__answer-actions"
                >
                  <button
                    type="button"
                    class="ask-tab__action"
                    :class="{ 'is-done': copiedIndex === position }"
                    @click="copyAnswer(position)"
                  >
                    <SolarIcon :name="copiedIndex === position ? 'check' : 'copy'" :size="14" />
                    <span>{{ copiedIndex === position ? "Copied" : "Copy" }}</span>
                  </button>
                  <button type="button" class="ask-tab__action" @click="shareAnswer(position)">
                    <SolarIcon name="share" :size="14" />
                    <span>Share</span>
                  </button>
                </div>
              </template>

              <p v-else class="ask-tab__body">{{ message.content }}</p>
            </article>
          </div>

          <form ref="composerEl" class="ask-tab__composer" @submit.prevent="submit">
            <label v-if="!listening" class="ask-tab__label" for="ask-tab-input">Ask a question</label>

            <div v-if="listening" class="ask-tab__voice" role="group" aria-label="Voice input">
              <button type="button" class="ask-tab__voice-trigger" aria-label="Stop voice input" @click="finishVoice">
                <FluidOrb :size="172" :level="orbLevel" />
              </button>
              <p class="ask-tab__voice-status">{{ voiceStatus }}</p>
              <p class="ask-tab__voice-transcript" :class="{ 'is-empty': !input.trim() }">
                {{ input.trim() || "Say what you want to ask." }}
              </p>
              <div class="ask-tab__voice-actions">
                <button type="button" class="ask-tab__action" @click="finishVoice">Use text</button>
                <button
                  type="button"
                  class="ask-tab__send"
                  :disabled="!input.trim() || streaming"
                  aria-label="Send question"
                  @click="submitVoice"
                >
                  <SolarIcon name="arrow-up" :size="18" :stroke-width="2" />
                </button>
              </div>
            </div>

            <div v-else class="ask-tab__field">
              <textarea
                id="ask-tab-input"
                ref="inputEl"
                v-model="input"
                rows="1"
                autocomplete="off"
                :enterkeyhint="isTouchDevice ? 'enter' : 'send'"
                :placeholder="composerPlaceholder"
                :disabled="streaming"
                @input="autoGrow"
                @keydown="onComposerKeydown"
              />
              <button
                v-if="voiceSupported"
                type="button"
                class="ask-tab__icon-button"
                :class="{ 'is-active': listening }"
                :aria-pressed="listening"
                :aria-label="listening ? 'Stop voice input' : 'Start voice input'"
                :title="listening ? 'Stop voice input' : 'Voice input'"
                @click="toggleVoice"
              >
                <SolarIcon name="microphone" :size="18" />
              </button>
              <button v-if="streaming" type="button" class="ask-tab__send" aria-label="Stop generating" @click="stop">
                <SolarIcon name="stop" :size="16" />
                <span>Stop</span>
              </button>
              <button v-else type="submit" class="ask-tab__send" :disabled="!input.trim()" aria-label="Send question">
                <SolarIcon name="arrow-up" :size="18" :stroke-width="2" />
              </button>
            </div>
            <fieldset v-if="webSites.length" class="ask-tab__web">
              <legend>Also search the web on</legend>
              <label v-for="site in webSites" :key="site" class="ask-tab__web-option">
                <input type="checkbox" :checked="activeWebSites.includes(site)" @change="toggleWebSite(site)" />
                <span>{{ site }}</span>
              </label>
            </fieldset>
          </form>

          <p class="ask-tab__status" role="status" aria-live="polite">{{ statusText }}</p>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  </div>
</template>
