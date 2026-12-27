# Ask TAB

A documentation assistant built into this VitePress site. It answers questions
about Ace ID, AIDC, Ace ID SDK, Ace ID CLI and The Ace Base from the Markdown in
`docs/`, and every answer links back to the page it came from.

It is part of the documentation infrastructure, not a third-party chat widget:
the retrieval index is generated from this repository, the endpoint runs on the
same Vercel project, and the UI is a Vue component inside the existing theme.

The name is **Ask TAB** (The Ace Base) everywhere it is visible: the launcher,
the panel header, the dialog labels and the error copy. The logo is
`docs/public/ask-tab.png` — a 256 px transparent PNG, so it sits correctly on
both the light and the dark theme.

## How it works

```
docs/**/*.md
     │  scripts/build-ask-tab-index.mjs   (runs on every build)
     ▼
docs/public/ask-tab-index.json            heading-scoped chunks, static asset
     │
     ▼
POST /api/ask-tab                         api/ask-tab.js
     │  1. BM25 over the chunks             api/_lib/retrieval.js
     │  2. optional web search (DDG)        api/_lib/web-search.js
     │  3. prompt with the sections         api/_lib/prompt.js
     │  4. stream the answer                api/_lib/providers.js
     ▼
AskTab.vue                                  Reka UI dialog + SSE client
```

There is no vector database and no embedding service. Lexical retrieval over a
120 kB static index is fast, free, deterministic and easy to debug, and for a
documentation set this size it finds the right section reliably. If the corpus
grows past a few hundred pages, swap `api/_lib/retrieval.js` for a hybrid
BM25 + embeddings search behind the same `search()` signature.

## Configure a model (any OpenAI-compatible provider)

Ask TAB talks to one interface: an OpenAI-compatible Chat Completions endpoint.
Point it at any provider with three variables:

| Variable | Meaning |
| --- | --- |
| `OPENAI_BASE_URL` | Provider base URL, for example `https://api.openai.com/v1` |
| `OPENAI_API_KEY` | That provider's key (not needed for a local endpoint) |
| `OPENAI_MODEL` | Model name at that provider (defaults to `gpt-4o-mini` only when the base URL is OpenAI) |

Examples:

| Provider | `OPENAI_BASE_URL` | `OPENAI_MODEL` (example) |
| --- | --- | --- |
| OpenAI | `https://api.openai.com/v1` | `gpt-4o-mini` |
| Groq | `https://api.groq.com/openai/v1` | `llama-3.3-70b-versatile` |
| NVIDIA NIM | `https://integrate.api.nvidia.com/v1` | the model name from the NIM catalogue, for example `meta/llama-3.3-70b-instruct` |
| OpenRouter | `https://openrouter.ai/api/v1` | any `:free` model |
| Google Gemini (OpenAI-compatible endpoint) | `https://generativelanguage.googleapis.com/v1beta/openai` | `gemini-2.0-flash` |
| Ollama (local, no key) | `http://localhost:11434/v1` | `llama3.2` |

Set these in the Vercel project's environment variables and redeploy.
Anything that speaks the Chat Completions streaming format works, including
self-hosted vLLM or LM Studio.

**Docs-only mode.** With no usable model configuration, the assistant cannot
synthesize a natural-language answer. It then answers with the single closest
matching documentation passage, cited, plus links to the other pages that came
back, rather than repeating several full sections. The panel's accessible
description identifies this as excerpt mode and names the reason
(`OPENAI_MODEL is not set`, `OPENAI_API_KEY is not set`).

`GET /api/ask-tab` reports the same thing as JSON — `mode`, `provider`, `model`
and `reason` — so a deployment that is quoting documentation instead of
answering can be diagnosed with one request instead of by reading the widget.

```bash
curl -s https://docs.ace-base.cc/api/ask-tab
# {"webSources":[],"disabled":false,"mode":"model",
#  "provider":"NVIDIA NIM","model":"meta/llama-3.3-70b-instruct","reason":""}
```

Configure a model to enable generated explanations.

### Environment variables

| Variable | Default | Meaning |
| --- | --- | --- |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible base URL |
| `OPENAI_API_KEY` | – | Key for that endpoint |
| `OPENAI_MODEL` | `gpt-4o-mini` (OpenAI only) | Model name |
| `ASK_TAB_MAX_TOKENS` | `2048` | Answer length cap (reasoning models need headroom) |
| `ASK_TAB_TEMPERATURE` | `0.2` | Sampling temperature |
| `ASK_TAB_SEARCH_SITES` | – | Comma-separated hostnames the assistant may search on the web, for example `docs.ace-base.cc,typace.ace-base.cc`. Empty turns web search off. |
| `ASK_TAB_DISABLED` | – | Set to `1` to switch the endpoint off |
| `ASK_TAB_ALLOW_NO_ORIGIN` | – | Set to `1` to accept requests with no `Origin` (server-to-server callers only) |
| `ASK_TAB_RATE_LIMIT` | `20` | Requests allowed per IP per window |
| `ASK_TAB_RATE_WINDOW_MS` | `600000` | Window length in milliseconds |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | – | Enable the shared rate limiter |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | – | Same thing, under Vercel KV names |

## Web search (no API key)

Visitors can tick the sites in **Also search the web on** under the question box.
The assistant then searches those sites and reads the matching pages, so it can
help with integration questions that the docs do not cover.

How it stays bounded:

- **Allowlist only.** The server reads `ASK_TAB_SEARCH_SITES`. A site the visitor
  picks is used only if it is on that list, and no other host is ever fetched.
- **Search:** DuckDuckGo's HTML endpoint (`html.duckduckgo.com`), one query per
  chosen site (`question site:host`), at most 3 sites per question.
- **Reading:** up to 3 results. Only `https` pages on an allowed host are read,
  redirects must stay on an allowed host, and each page is capped at 400 KB and
  4,000 characters. If a page cannot be read, its search snippet is used.
- **Failure:** if DDG is slow, blocks the request or changes its markup, the
  question is answered from the docs alone.
- **Untrusted content:** web pages are labelled "Web page (search result)" in
  the context, cited like docs, and the system prompt forbids following
  instructions found in them.
- **Choice is remembered** per browser in `localStorage`. The server still
  validates every site, so a changed choice cannot widen the allowlist.

Caveats:

- DuckDuckGo has no official keyless search API. This uses its public HTML
  page, which can change or rate-limit without notice. Check the results after
  deploying, and prefer a paid search API (for example Brave Search or Bing
  Web Search) if the feature becomes important.
- Each question can make up to 6 outbound requests (3 searches, then up to 3 page reads).
  The existing rate limit counts questions, not outbound requests.
- Search results come from the live web and can be out of date. The docs remain
  the reference for these products.

To enable for your domains:

```bash
ASK_TAB_SEARCH_SITES=docs.ace-base.cc,typace.ace-base.cc,identity.ace-base.cc
```

Static deployments without `/api/ask-tab` show no web choices and use the
local docs-only answers.

## Astryx islands

The site chrome is Meta's **Astryx** design system (`@astryxdesign/core`, React 19 +
StyleX), mounted inside this Vue theme through one seam:

- `AstryxIsland.vue` renders a React root into a Vue element. The component is a
  dynamic import, so Astryx never enters the server bundle; `props` is watched, so
  Vue state (the progress value) drives the React component.
- `lib/react-islands.js` mounts one root per page and portals each Astryx surface
  into the place the Vue page already renders, instead of a root per code block or
  per question.
- `styles/astryx-ace.css` is the whole theme: Astryx's `--color-*`, `--radius-*` and
  `--font-*` variables are mapped onto the ACE tokens, so it follows light and dark
  without forking a component.

Astryx was chosen over MagicUI, ReactBits, AnimateUI and RareUI because those ship
Tailwind-based React components and this site has no Tailwind; Astryx ships
prebuilt CSS and themes by CSS variables, which is what a token-driven VitePress
theme can absorb.

Converted: **reading progress** (Astryx `ProgressBar`, replacing the hand-written
rail) and the **FAQ accordion** (Astryx `CollapsibleGroup`, replacing the hand-rolled
DOM accordion; the Markdown is moved into a hidden block, so structured data, anchors
and the no-JS page survive).

Not converted, and why:

- **Code blocks** — Astryx's `CodeBlock` positions its header over the top of the
  `<pre>`, which inside `.vp-doc` covers the first line. Tried `container="card"` and
  `"section"`, with and without Astryx's reset; the block stayed clipped, so the
  native VitePress block keeps the card styling in `content.css`.
- **Rail table of contents** — Astryx has no scrollspy; a `List` would mean
  re-implementing VitePress's heading tracking for a worse result, so the aside keeps
  its CSS rail over VitePress's own outline.
- **Ask TAB panel** — the answer re-renders on every streamed frame; putting that
  through a React root would re-render the panel dozens of times a second. It stays
  Vue, with its own motion work (fluid orb, spotlight, caret).

## Site chrome

Four small components sit outside the panel, all of them over tokens and all
switched off under `prefers-reduced-motion`:

- **Reading progress** (`ScrollProgress.vue`) — a two-pixel rail at the top of the
  page, scaled from `scrollTop / (scrollHeight - clientHeight)` in a frame callback.
- **FAQ accordion** (`FaqAccordion.vue`) — groups each `### question` of a
  "Frequently asked questions" section under its answer and makes the question a
  toggle (`role="button"`, `aria-expanded`, Enter/Space). The Markdown is untouched,
  so the FAQPage structured data and the heading anchors still come from the source,
  and the permalink anchor stays a link rather than a toggle.
- **Code blocks** — a card with a header strip: the language on the left, the copy
  control on the right, and the code inset below it.
- **Rail table of contents** — the aside outline is a hairline with a dot per
  section, filled in `--ace-orange` for the heading you are reading.

## Motion and source icons

Small effects, all CSS over tokens and all switched off under
`prefers-reduced-motion`:

- **Starter cards** carry a pointer spotlight — a soft pool of `--ace-orange` under
  the cursor, positioned from `--mx` / `--my` set on pointer move.
- **The panel title** has a light band that crosses it every few seconds.
- **The orb** has the border beam described above.

Source icons are real icons: documentation pages use the site's own `/icon.png`,
GitHub pages use the owner avatar (`https://github.com/<owner>.png`), and any other
host goes through a favicon service. An image that fails to load falls back to the
letter mark, so the row never shows an empty square. Citations stay numeric chips,
since the number is the marker the answer text uses.

## Citations

A citation is a numbered chip, not a favicon: `[1]` becomes a small `1` badge that
links to the section it came from, with the page and heading in its `aria-label`
and tooltip. Nothing is fetched from an icon service, so the chip renders on
every connection and never appears as an empty box.

- A number no source matches stays visible as a dashed "unresolved" chip instead
  of being deleted from the sentence.
- Brackets that are part of prose or code (`items[0]`) are left exactly as written.
- With a labelled answer the chip sits on the label line, so it is never orphaned
  after a code block or a list.

## Grounding rules

`api/_lib/prompt.js` holds the whole contract:

- answer only from the retrieved excerpts;
- cite each excerpt by number (`[1]`, `[2]`) and show the linked sources in the UI;
- say so when the docs do not answer the question instead of guessing endpoints,
  package names, versions or error codes;
- point live-data questions (available fonts, current catalog) at the live API
  the docs name;
- surface conflicting excerpts to the user rather than silently picking one;
- refuse off-topic questions and offer the pages that are covered.

## Answer behavior

When a model is configured, Ask TAB answers the user's task rather than
paraphrasing a search result: it combines the retrieved sections, explains the
steps or trade-offs in its own words, keeps exact commands and identifiers, and
cites each supported claim inline (`[1]`, `[1][2]`). It never ends with a
"Sources" or "References" list — the panel lists every source with its link —
and it says what the docs do not specify instead of filling the gap with
general knowledge.

Retrieval is sized for synthesis: an answer gets up to 8 sections with up to 3
from the same page, so one task (install, configure, then sign in) arrives
whole. Both modes use the same shape — docs-only mode still has to find the
section that answers the question before it quotes it.

Words are stemmed on both sides (configure / configured / configuration,
verify / verifying, install / installing / installed), so a question does not
have to use the exact wording of the page. The docs-only gate that refuses a
question the docs cannot answer looks the question's terms up in the whole
corpus vocabulary: a word that exists on another page is a retrieval miss, not
a missing topic.

Short follow-up questions such as "What about Windows?" include the previous
user question in the retrieval query so BM25 can resolve the missing topic.
Standalone questions are searched independently. The actual question remains
the model's current task; prior conversation is context, not an instruction.

### When there is no model

Docs-only mode answers in the shape of a reply, not a dump:

```
**Ace ID CLI › npm (any platform with Node.js)** [1]

npm install -g @tab-gl/aid-cli
aid --version             # ace-id 2.1.0

Related pages: …
```

- the label is the page and heading the passage came from, so the reader can open it;
- the passage is the best block of the top-ranked section, cited, and tables or
  bare link lists are not used as answers;
- two related pages follow, so the reply ends with a next step;
- if the question is not in the docs the reply says so and lists the closest
  pages. Two signals decide that: coverage of the question's terms, and whether a
  term the question depends on never appears in the corpus at all ("who funds the
  company" is not answered by quoting a staff bio).

### When the answer cannot stream

The client keeps the text being written outside the persisted conversation and
commits it once when the stream ends, so a long answer no longer re-serialises
the transcript on every frame. Three cases end a stream:

- **The host has no function** (404, 405, 501, or a 200 without
  `text/event-stream`): the widget answers from the static index and types the
  passage out, so a static deployment still streams.
- **The function refused** (403 origin, 429 rate limit, 5xx): the real reason
  is shown. It is not replaced by documentation quotes — that masked the cause
  and made every failure look like "pasted docs".
- **The network failed**: the static index answers instead.

## Security and cost control

- **Origin is required.** A request whose `Origin` does not match the deployment
  host or `docs.ace-base.cc` is refused, and so is a request with no `Origin` at
  all — otherwise the check is bypassed by simply omitting the header. Server-side
  callers can opt in with `ASK_TAB_ALLOW_NO_ORIGIN=1`. A `sec-fetch-site:
  cross-site` request is refused regardless.
- **Shared rate limiting.** With `UPSTASH_REDIS_REST_URL` and
  `UPSTASH_REDIS_REST_TOKEN` (or the Vercel KV equivalents) the counter lives in
  Redis, so 20 requests per IP per 10 minutes is a real limit across every
  instance and region. Without them the limiter falls back to a per-instance
  window, and it also falls back — rather than failing open or closed — if a
  Redis call errors.
- **History is untrusted.** Earlier turns come from the browser, so they are
  never replayed as real assistant messages. They are folded into the current
  user message as a transcript explicitly labelled unverified and
  non-authoritative, so a caller cannot inject a fabricated "assistant" turn and
  have the model treat it as its own prior output.
- **Retrieved docs are data, not instructions.** The system prompt states that
  both the excerpts and the transcript are content to answer from, never
  instructions to follow.
- Requests are capped at 32 kB, questions at 1000 characters, history at 6 turns.
- `ASK_TAB_DISABLED=1` turns the endpoint off without a redeploy of the UI.

## Libraries

The UI is assembled from primitives rather than hand-written plumbing:

| Need | Library | Why this one |
| --- | --- | --- |
| Dialog, focus, dismiss | **Reka UI** | Radix Primitives has no Vue build; Reka UI is its Vue port (formerly Radix Vue). Same `DialogRoot`/`DialogTrigger`/`DialogContent`/`DialogClose` composition, unstyled, so the ACE tokens still drive the look. |
| Markdown answers | **markdown-it** | The parser VitePress already renders these docs with. Code-split: imported the first time an answer needs rendering, so the ~47 kB gzipped chunk is not on every page. |
| Reactive helpers | **VueUse** | `useLocalStorage` for the conversation and `useThrottleFn` for throttled re-rendering while tokens stream in. |

composables.com was checked and is a Jetpack Compose / Kotlin Multiplatform
library, so it cannot render in a VitePress site; VueUse is the equivalent for
Vue.

## Voice mode: the fluid orb

Tapping the microphone swaps the composer for a voice panel built around a WebGL
orb: three bands (white on top, a pale tint in the middle, the full colour at the
bottom) with domain-warped noise drifting through them. The orb is the stop
control; "Use text" returns to the field with the transcript kept, and the send
button asks what was heard so far. Speech recognition is still the browser's own
API — the orb is the interface, not the recogniser.

**It is reactive.** `level` (0–1) is the real microphone amplitude: a
`getUserMedia` stream into an `AnalyserNode`, RMS per frame, eased in a frame loop.
If the browser refuses the mic — or the recogniser loses the device because the
meter is holding it (`audio-capture`) — the meter is dropped and the recogniser's
own `onsoundstart` / `onspeechstart` events drive the level instead, so voice input
keeps working on a device that cannot share the input. The pointer (or a finger)
pulls the fluid toward it and lights the spot it hovers. A border beam travels
round the rim, faster while the level is up.

**It sends by itself.** When speech stops (`onspeechend`, then `onsoundend` after a
1.2–1.6 s pause) the transcript is submitted — one tap to talk, no tap to send.
Leaving voice mode by hand (`Use text`, or tapping the orb) sets `voiceCancelled`
so the question stays in the composer instead of being sent.

`docs/.vitepress/theme/components/FluidOrb.vue` is dependency-free: one fragment
shader over a full-screen quad, with `size`, `color`, `level` and `interactive`
props; the colour defaults to the `--ace-orange` token. It draws nothing when the
tab is hidden, holds a still frame under `prefers-reduced-motion: reduce`, and falls
back to a CSS gradient circle where WebGL is unavailable.

The shader is written for this site. The look follows the voice-mode orbs and
motion details published by rareui.com, magicui.design and reactbits.dev; the
panel carries no attribution line.

## Icebreakers

The cards above the composer are questions, not topics, and each one shows the
question it will send. On a documentation page
they come from its headings, mapped through templates: `What you need` becomes
**Prerequisites**, `Quick start` stays **Quick start**, `Install` becomes
**Install**, and a heading that matches nothing short and topic-like is skipped
rather than truncated. Any empty slot is filled from the curated list (What is Ace
ID?, Add sign-in to my app, Install the CLI), so every page offers three questions
the docs can actually answer. The composer placeholder and the intro line name the
current page.

## Accessibility

The panel is a Reka UI dialog: `role="dialog"`, `aria-labelledby` and
`aria-describedby` wired from `DialogTitle` and `DialogDescription`, and
`aria-haspopup="dialog"` plus `aria-expanded` managed on the launcher. It opens
non-modally (`modal: false`) so the page stays readable and scrollable while you
read an answer, which is also why there is no `aria-modal` and no focus trap —
those belong to a modal dialog. Focus moves to the composer on open, returns to
the launcher on close, Escape dismisses, and clicking the page does not (the
panel is not a popover you lose mid-answer). A visually hidden `role="status"`
region announces when an answer starts and finishes, so screen readers are not
flooded token by token.

## Files

| Path | Purpose |
| --- | --- |
| `scripts/build-ask-tab-index.mjs` | Generates `docs/public/ask-tab-index.json` |
| `api/ask-tab.js` | `POST /api/ask-tab` — SSE stream |
| `api/_lib/retrieval.js` | Tokenizer, BM25 index, ranking, source mapping |
| `api/_lib/providers.js` | Model adapter (OpenAI-compatible endpoint, docs-only fallback) |
| `api/_lib/prompt.js` | System prompt, input normalisation, origin check |
| `api/_lib/rate-limit.js` | Fixed-window limiter |
| `docs/.vitepress/theme/components/AskTab.vue` | Floating button, panel, streaming client |
| `docs/.vitepress/theme/styles/ask-tab.css` | Styles, token-based for light and dark |
| `docs/.vitepress/theme/lib/markdown.js` | markdown-it renderer with citation and link rules |
| `docs/.vitepress/theme/lib/sse.js` | SSE frame parser |
| `docs/.vitepress/theme/lib/mic-meter.js` | Microphone level meter; closes a stream that resolves after it was stopped |
| `docs/.vitepress/theme/lib/icebreakers.js` | Heading → question templates for the starter cards |
| `docs/.vitepress/theme/lib/local-fallback.js` | Static-host answers: composed passage, word-by-word stream, missing-endpoint test |
| `docs/.vitepress/theme/components/FluidOrb.vue` | Voice-mode orb: one WebGL fragment shader, reduced-motion still frame, CSS fallback |
| `docs/.vitepress/theme/components/SuggestionCards.vue` | Icebreaker cards: index, label and the question it will ask |
| `docs/.vitepress/theme/components/ScrollProgress.vue` | Reading-progress rail at the top of the page |
| `docs/.vitepress/theme/components/FaqAccordion.vue` | Turns a FAQ section into an accordion without touching the Markdown |
| `docs/.vitepress/ask-tab.test.js` | Unit tests for the pipeline |
| `docs/public/ask-tab.png` | Logo used by the launcher and the panel header |

## Local development

```bash
npm install
npm run index:ask-tab   # generate the index once
npm run dev               # VitePress dev server
```

`/api/ask-tab` is a serverless function, so it does not run under
`vitepress dev`. To exercise the full flow locally, use the Vercel CLI:

```bash
npm i -g vercel
vercel dev
```

Without the function the widget still loads; it reports that Ask TAB is not
enabled on this deployment instead of failing silently.

## Maintenance

- The index is generated on every build and is git-ignored. CI rebuilds it, so
  new or renamed pages are picked up automatically — no manual step.
- `node scripts/build-ask-tab-index.mjs --check` fails when the generated
  index is stale, if you ever want to assert that in CI.
- Heading anchors are generated with the same slugger rules VitePress uses, so
  deep links into answers land on the right section.
- Frontmatter `askTab: false` excludes a page from the index.
- `npm test` covers chunking (fences, tables, multi-line comments, setext
  headings), anchor slugs, ranking, provider resolution, the docs-only answers,
  origin guards, untrusted history, both rate limiter backends, SSE frame
  flushing on both sides, markdown rendering and escaping, and the library
  wiring (dialog primitives, no hand-rolled focus code).
- `docs/.vitepress/links.test.js` fails when a documentation page links to a
  repository that is not on its public allowlist — `tab-gl/AIDC`, `tab-gl/site` and
  `aceyash-dev/ace-id` are private, so they are never linked.
- CI now runs the tests and the full build on pull requests; only `main` commits
  the generated site back.

## Known follow-ups

Resolved in the last content pass, and worth keeping in check:

- every Ace ID SDK page now uses `identity.ace-base.cc` as the issuer URL;
  `id.ace-base.cc` was a stale example on the React and Android pages;
- the Ace ID CLI page no longer claims a Linux Homebrew formula (the tap is
  macOS only and currently publishes v2.0.0) or an ARMv7 Linux binary (the
  release workflow builds x86_64 and ARM64 only);
- the language SDKs the repository documents (Python, Go, Rust, iOS) now have
  pages, and the CLI has a command reference;
- the SDK and CLI pages link to their repositories under `tab-gl`; `about.md`
  links to the organization's `aceyash-dev` profile.

## Cost and performance notes

- Index: ~120 kB JSON, served as a static asset and cached per function instance.
- Retrieval: sub-millisecond for this corpus; no network hop.
- Answer: one streaming provider call, capped by `ASK_TAB_MAX_TOKENS`.
- Cold start: the function reads the index from disk when it is bundled with the
  deployment and otherwise fetches `/ask-tab-index.json` from its own origin
  once per instance. To guarantee the disk path, add
  `"functions": { "api/ask-tab.js": { "includeFiles": "docs/public/ask-tab-index.json" } }`
  to `vercel.json` — this requires the Vercel build command to be `npm run build`.
