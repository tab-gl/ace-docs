<script setup>
/**
 * Admin panel for the news page (/admin/news).
 *
 * Sign-in posts the password to /api/news-auth, which sets an HttpOnly session
 * cookie; every write then goes to /api/news with that cookie. No token is
 * ever handled by the page.
 */
import { onMounted, reactive, ref } from "vue";

const state = ref("checking"); // checking | login | ready
const authError = ref("");
const password = ref("");
const signingIn = ref(false);

const items = ref([]);
const listState = ref("idle"); // idle | loading | ready | error
const listError = ref("");

const form = reactive({ id: "", title: "", body: "", url: "", pinned: false });
const saving = ref(false);
const formError = ref("");
const message = ref("");

async function request(path, { method = "GET", body } = {}) {
  const response = await fetch(path, {
    method,
    credentials: "same-origin",
    headers: {
      accept: "application/json",
      ...(body === undefined ? {} : { "content-type": "application/json" })
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok) {
    const error = new Error(data?.error || `request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return data;
}

async function checkSession() {
  state.value = "checking";
  authError.value = "";
  try {
    const data = await request("/api/news-auth");
    if (data?.configured === false) {
      authError.value = "News admin login is not configured: set NEWS_ADMIN_PASSWORD in Vercel.";
      state.value = "login";
      return;
    }
    if (data?.authenticated) {
      state.value = "ready";
      await load();
    } else {
      state.value = "login";
    }
  } catch (error) {
    authError.value = `Could not reach the news API: ${error.message}`;
    state.value = "login";
  }
}

async function signIn() {
  authError.value = "";
  signingIn.value = true;
  try {
    await request("/api/news-auth", { method: "POST", body: { password: password.value } });
    password.value = "";
    state.value = "ready";
    await load();
  } catch (error) {
    authError.value = error.status === 401 ? "Wrong password." : error.message;
  } finally {
    signingIn.value = false;
  }
}

async function signOut() {
  try {
    await request("/api/news-auth", { method: "DELETE" });
  } catch {
    /* the cookie may already be gone */
  }
  items.value = [];
  resetForm();
  message.value = "";
  state.value = "login";
}

async function load() {
  listState.value = "loading";
  listError.value = "";
  try {
    const data = await request("/api/news");
    items.value = Array.isArray(data?.items) ? data.items : [];
    listState.value = "ready";
  } catch (error) {
    listError.value = error.message;
    listState.value = "error";
  }
}

function resetForm() {
  form.id = "";
  form.title = "";
  form.body = "";
  form.url = "";
  form.pinned = false;
  formError.value = "";
}

function edit(item) {
  form.id = item.id;
  form.title = item.title || "";
  form.body = item.body || "";
  form.url = item.url || "";
  form.pinned = Boolean(item.pinned);
  formError.value = "";
  message.value = "";
}

async function save() {
  formError.value = "";
  message.value = "";
  saving.value = true;
  const payload = { title: form.title, body: form.body, url: form.url, pinned: form.pinned };
  try {
    if (form.id) {
      await request("/api/news", { method: "PATCH", body: { id: form.id, ...payload } });
      message.value = "Announcement updated.";
    } else {
      await request("/api/news", { method: "POST", body: payload });
      message.value = "Announcement published.";
    }
    resetForm();
    await load();
  } catch (error) {
    if (error.status === 401) {
      state.value = "login";
      authError.value = "Session expired. Sign in again.";
      return;
    }
    formError.value = error.message;
  } finally {
    saving.value = false;
  }
}

async function remove(item) {
  if (!window.confirm(`Delete “${item.title}”?`)) return;
  message.value = "";
  formError.value = "";
  try {
    await request(`/api/news?id=${encodeURIComponent(item.id)}`, { method: "DELETE" });
    if (form.id === item.id) resetForm();
    message.value = "Announcement deleted.";
    await load();
  } catch (error) {
    if (error.status === 401) {
      state.value = "login";
      authError.value = "Session expired. Sign in again.";
      return;
    }
    formError.value = error.message;
  }
}

onMounted(checkSession);
</script>

<template>
  <div class="news-admin">
    <p v-if="state === 'checking'" class="news-admin__status" role="status">Checking session…</p>

    <form v-else-if="state === 'login'" class="news-admin__card news-admin__login" @submit.prevent="signIn">
      <h2 class="news-admin__heading">Sign in</h2>
      <p class="news-admin__hint">Enter the news admin password to manage announcements.</p>
      <label class="news-admin__label" for="news-admin-password">Password</label>
      <input
        id="news-admin-password"
        v-model="password"
        class="news-admin__input"
        type="password"
        autocomplete="current-password"
        required
      />
      <p v-if="authError" class="news-admin__error" role="alert">{{ authError }}</p>
      <button class="news-admin__button" type="submit" :disabled="signingIn">
        {{ signingIn ? "Signing in…" : "Sign in" }}
      </button>
    </form>

    <div v-else class="news-admin__panel">
      <div class="news-admin__bar">
        <h2 class="news-admin__heading">Announcements</h2>
        <button class="news-admin__button news-admin__button--ghost" type="button" @click="signOut">Sign out</button>
      </div>

      <p v-if="message" class="news-admin__notice" role="status">{{ message }}</p>

      <form class="news-admin__card" @submit.prevent="save">
        <h3 class="news-admin__subheading">{{ form.id ? "Edit announcement" : "New announcement" }}</h3>
        <label class="news-admin__label" for="news-admin-title">Title</label>
        <input id="news-admin-title" v-model="form.title" class="news-admin__input" type="text" maxlength="120" required />

        <label class="news-admin__label" for="news-admin-body">Body (Markdown)</label>
        <textarea id="news-admin-body" v-model="form.body" class="news-admin__textarea" rows="8" maxlength="4000" required />

        <label class="news-admin__label" for="news-admin-url">Link (optional)</label>
        <input id="news-admin-url" v-model="form.url" class="news-admin__input" type="text" placeholder="/projects or https://…" />

        <label class="news-admin__check">
          <input v-model="form.pinned" type="checkbox" />
          Pin to the top of the feed
        </label>

        <p v-if="formError" class="news-admin__error" role="alert">{{ formError }}</p>
        <div class="news-admin__actions">
          <button class="news-admin__button" type="submit" :disabled="saving">
            {{ saving ? "Saving…" : form.id ? "Save changes" : "Publish" }}
          </button>
          <button v-if="form.id" class="news-admin__button news-admin__button--ghost" type="button" @click="resetForm">
            Cancel
          </button>
        </div>
      </form>

      <p v-if="listState === 'loading'" class="news-admin__status" role="status">Loading announcements…</p>
      <p v-else-if="listState === 'error'" class="news-admin__error" role="alert">{{ listError }}</p>
      <p v-else-if="!items.length" class="news-admin__status">No announcements yet.</p>
      <ol v-else class="news-admin__list">
        <li v-for="item in items" :key="item.id" class="news-admin__item">
          <div class="news-admin__item-head">
            <strong class="news-admin__item-title">{{ item.title }}</strong>
            <span v-if="item.pinned" class="news-admin__pill">Pinned</span>
          </div>
          <div class="news-admin__actions">
            <button class="news-admin__button news-admin__button--ghost" type="button" @click="edit(item)">Edit</button>
            <button class="news-admin__button news-admin__button--danger" type="button" @click="remove(item)">Delete</button>
          </div>
        </li>
      </ol>
    </div>
  </div>
</template>
