<script setup>
/**
 * Announcements feed for /news.
 *
 * The announcements themselves live outside the repository (Upstash Redis, read
 * through GET /api/news), so publishing is not a commit. This component only
 * renders them: loading, empty and failure states are explicit, and the body is
 * Markdown rendered with raw HTML disabled.
 */
import { onMounted, ref } from "vue";
import { renderPlainMarkdown } from "../lib/markdown.js";

const items = ref([]);
const state = ref("loading");

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric"
});

function dateLabel(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : dateFormatter.format(date);
}

function bodyHtml(markdown) {
  return renderPlainMarkdown(markdown);
}

async function load() {
  state.value = "loading";
  try {
    const response = await fetch("/api/news", { headers: { accept: "application/json" } });
    if (!response.ok) throw new Error(`news request failed (${response.status})`);
    const data = await response.json();
    items.value = Array.isArray(data?.items) ? data.items : [];
    state.value = "ready";
  } catch {
    state.value = "error";
  }
}

onMounted(load);
</script>

<template>
  <div class="news-feed">
    <p v-if="state === 'loading'" class="news-feed__status" role="status">Loading announcements…</p>
    <p v-else-if="state === 'error'" class="news-feed__status" role="status">
      Announcements could not be loaded right now. Try again shortly.
    </p>
    <p v-else-if="!items.length" class="news-feed__status">No announcements yet.</p>
    <ol v-else class="news-feed__list">
      <li v-for="item in items" :key="item.id" class="news-item">
        <article>
          <header class="news-item__head">
            <h2 class="news-item__title">{{ item.title }}</h2>
            <p class="news-item__meta">
              <time :datetime="item.publishedAt">{{ dateLabel(item.publishedAt) }}</time>
              <span v-if="item.pinned" class="news-item__pinned">Pinned</span>
            </p>
          </header>
          <div class="news-item__body" v-html="bodyHtml(item.body)" />
          <p v-if="item.url" class="news-item__link">
            <a :href="item.url" target="_blank" rel="noreferrer noopener">Read more</a>
          </p>
        </article>
      </li>
    </ol>
  </div>
</template>
