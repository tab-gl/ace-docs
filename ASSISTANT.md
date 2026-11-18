# ACE Assistant

A documentation assistant built into this VitePress site. It answers questions
about Typace, Ace ID SDK, Ace ID CLI and The Ace Base from the Markdown in
`docs/`, and every answer links back to the page it came from.

It is part of the documentation infrastructure, not a third-party chat widget:
the retrieval index is generated from this repository, the endpoint runs on the
same Vercel project, and the UI is a Vue component inside the existing theme.

## How it works

```
docs/**/*.md
     │  scripts/build-assistant-index.mjs   (runs on every build)
     ▼
docs/public/assistant-index.json            heading-scoped chunks, static asset
     │
     ▼
POST /api/assistant                         api/assistant.js
     │  1. BM25 over the chunks             api/_lib/retrieval.js
     │  2. prompt with the top 6 sections   api/_lib/prompt.js
     │  3. stream the answer                api/_lib/providers.js
     ▼
AceAssistant.vue                            floating button + panel, SSE client
```

There is no vector database and no embedding service. Lexical retrieval over a
120 kB static index is fast, free, deterministic and easy to debug, and for a
documentation set this size it finds the right section reliably. If the corpus
grows past a few hundred pages, swap `api/_lib/retrieval.js` for a hybrid
BM25 + embeddings search behind the same `search()` signature.

## Free-first by default

With no configuration at all the assistant still works, in **docs-only mode**:
it quotes the best-matching sections and links them. Nothing is generated, so
nothing can be invented and nothing is billed.

To get written answers, set one provider. Any of these work on a free tier:

| Provider | Environment |
| --- | --- |
| Groq | `ACE_ASSISTANT_PROVIDER=openai`, `ACE_ASSISTANT_BASE_URL=https://api.groq.com/openai/v1`, `ACE_ASSISTANT_MODEL=llama-3.3-70b-versatile`, `ACE_ASSISTANT_API_KEY=…` |
| OpenRouter | `ACE_ASSISTANT_PROVIDER=openai`, `ACE_ASSISTANT_BASE_URL=https://openrouter.ai/api/v1`, `ACE_ASSISTANT_MODEL=…:free`, `ACE_ASSISTANT_API_KEY=…` |
| Google Gemini | `ACE_ASSISTANT_PROVIDER=gemini`, `ACE_ASSISTANT_API_KEY=…` |
| Anthropic | `ACE_ASSISTANT_PROVIDER=anthropic`, `ACE_ASSISTANT_API_KEY=…` |
| OpenAI | `ACE_ASSISTANT_PROVIDER=openai`, `ACE_ASSISTANT_API_KEY=…` |
| Local (Ollama, vLLM, LM Studio) | `ACE_ASSISTANT_PROVIDER=openai`, `ACE_ASSISTANT_BASE_URL=http://localhost:11434/v1`, `ACE_ASSISTANT_MODEL=llama3.2` |

A keyless local base URL is accepted, so self-hosted inference needs no key at
all. `ACE_ASSISTANT_PROVIDER=auto` (the default) picks the first provider whose
key exists, and falls back to docs-only mode when there is none.

### All environment variables

| Variable | Default | Meaning |
| --- | --- | --- |
| `ACE_ASSISTANT_PROVIDER` | `auto` | `openai`, `anthropic`, `gemini`, `extractive` or `auto` |
| `ACE_ASSISTANT_MODEL` | provider default | Model name |
| `ACE_ASSISTANT_BASE_URL` | provider default | OpenAI-compatible base URL |
| `ACE_ASSISTANT_API_KEY` | – | Key for the chosen provider |
| `ACE_ASSISTANT_MAX_TOKENS` | `800` | Answer length cap |
| `ACE_ASSISTANT_TEMPERATURE` | `0.2` | Sampling temperature |
| `ACE_ASSISTANT_DISABLED` | – | Set to `1` to switch the endpoint off |
| `ACE_ASSISTANT_ALLOW_NO_ORIGIN` | – | Set to `1` to accept requests with no `Origin` (server-to-server callers only) |
| `ACE_ASSISTANT_RATE_LIMIT` | `20` | Requests allowed per IP per window |
| `ACE_ASSISTANT_RATE_WINDOW_MS` | `600000` | Window length in milliseconds |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | – | Enable the shared rate limiter |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | – | Same thing, under Vercel KV names |

`OPENAI_API_KEY`, `ANTHROPIC_API_KEY` and `GEMINI_API_KEY` / `GOOGLE_API_KEY`
are also read as fallbacks.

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

## Security and cost control

- **Origin is required.** A request whose `Origin` does not match the deployment
  host or `docs.ace-base.cc` is refused, and so is a request with no `Origin` at
  all — otherwise the check is bypassed by simply omitting the header. Server-side
  callers can opt in with `ACE_ASSISTANT_ALLOW_NO_ORIGIN=1`. A `sec-fetch-site:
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
- `ACE_ASSISTANT_DISABLED=1` turns the endpoint off without a redeploy of the UI.

## Accessibility

The panel is a labelled dialog (`aria-modal`, `aria-labelledby`) with a focus
trap on Tab, Escape to close, focus returned to the launcher on close, and a
visually hidden `role="status"` region that announces when an answer starts and
finishes — the streaming log itself is not a live region, so screen readers are
not flooded token by token.

## Files

| Path | Purpose |
| --- | --- |
| `scripts/build-assistant-index.mjs` | Generates `docs/public/assistant-index.json` |
| `api/assistant.js` | `POST /api/assistant` — SSE stream |
| `api/_lib/retrieval.js` | Tokenizer, BM25 index, ranking, source mapping |
| `api/_lib/providers.js` | Provider adapter (OpenAI-compatible, Anthropic, Gemini, docs-only) |
| `api/_lib/prompt.js` | System prompt, input normalisation, origin check |
| `api/_lib/rate-limit.js` | Fixed-window limiter |
| `docs/.vitepress/theme/components/AceAssistant.vue` | Floating button, panel, streaming client |
| `docs/.vitepress/theme/styles/assistant.css` | Styles, token-based for light and dark |
| `docs/.vitepress/assistant.test.js` | Unit tests for the pipeline |

## Local development

```bash
npm install
npm run index:assistant   # generate the index once
npm run dev               # VitePress dev server
```

`/api/assistant` is a serverless function, so it does not run under
`vitepress dev`. To exercise the full flow locally, use the Vercel CLI:

```bash
npm i -g vercel
vercel dev
```

Without the function the widget still loads; it reports that the assistant is
not enabled on this deployment instead of failing silently.

## Maintenance

- The index is generated on every build and is git-ignored. CI rebuilds it, so
  new or renamed pages are picked up automatically — no manual step.
- `node scripts/build-assistant-index.mjs --check` fails when the generated
  index is stale, if you ever want to assert that in CI.
- Heading anchors are generated with the same slugger rules VitePress uses, so
  deep links into answers land on the right section.
- Frontmatter `assistant: false` excludes a page from the index.
- `npm test` covers chunking (fences, tables, multi-line comments, setext
  headings), anchor slugs, ranking, provider resolution, the docs-only answers,
  origin guards, untrusted history, both rate limiter backends, SSE frame
  flushing on both sides, and the accessibility contract.
- CI now runs the tests and the full build on pull requests; only `main` commits
  the generated site back.

## Known follow-ups

Two documentation inconsistencies are visible from the index and are worth
fixing in the content (the assistant is instructed to surface conflicts rather
than choose a side):

- the Ace ID SDK pages use both `identity.ace-base.cc` and `id.ace-base.cc` as
  the issuer URL;
- `about.md` and `typace.md` link to repositories under a different GitHub owner
  than the `tab-gl` organisation used elsewhere.

## Cost and performance notes

- Index: ~120 kB JSON, served as a static asset and cached per function instance.
- Retrieval: sub-millisecond for this corpus; no network hop.
- Answer: one streaming provider call, capped by `ACE_ASSISTANT_MAX_TOKENS`.
- Cold start: the function reads the index from disk when it is bundled with the
  deployment and otherwise fetches `/assistant-index.json` from its own origin
  once per instance. To guarantee the disk path, add
  `"functions": { "api/assistant.js": { "includeFiles": "docs/public/assistant-index.json" } }`
  to `vercel.json` — this requires the Vercel build command to be `npm run build`.
