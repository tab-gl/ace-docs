import { renderExtractive } from "./answer.js";

/**
 * Model adapter for Ask TAB. Every model call goes through one OpenAI-compatible
 * Chat Completions endpoint, so any provider works by changing two variables:
 *
 *   OPENAI_BASE_URL   e.g. https://api.openai.com/v1, https://api.groq.com/openai/v1,
 *                     https://openrouter.ai/api/v1, http://localhost:11434/v1 (Ollama)
 *   OPENAI_API_KEY    the provider's key (optional for a local endpoint)
 *   OPENAI_MODEL      the model name at that provider (required unless OPENAI_BASE_URL
 *                     is OpenAI itself, where it defaults to gpt-4o-mini)
 *
 * With no usable configuration the assistant answers in docs-only mode: it
 * quotes the retrieved sections and never generates text.
 *
 * Optional tuning: ASK_TAB_MAX_TOKENS (default 2048), ASK_TAB_TEMPERATURE (default 0.2),
 * ASK_TAB_TIMEOUT_MS (default 20000 — how long one attempt may wait for the
 * provider's response headers before it is aborted and retried once).
 */

const OPENAI_DEFAULT_BASE = "https://api.openai.com/v1";
const OPENAI_DEFAULT_MODEL = "gpt-4o-mini";

function firstEnv(env, name) {
  const value = env[name];
  return value && String(value).trim() ? String(value).trim() : "";
}

function isLocalBase(baseUrl) {
  return /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|\/|$)/.test(baseUrl);
}

/**
 * Resolves the model configuration without ever throwing. A missing key or
 * model is not an error: the assistant falls back to docs-only answers, and
 * `reason` says why, for logs and the health check.
 */
export function resolveProviderConfig(env = {}) {
  const apiKey = firstEnv(env, "OPENAI_API_KEY");
  const explicitBase = firstEnv(env, "OPENAI_BASE_URL");
  const baseUrl = (explicitBase || OPENAI_DEFAULT_BASE).replace(/\/+$/, "");
  const explicitModel = firstEnv(env, "OPENAI_MODEL");
  const model = explicitModel || (baseUrl === OPENAI_DEFAULT_BASE ? OPENAI_DEFAULT_MODEL : "");

  let reason = "";
  if (!model) reason = "OPENAI_MODEL is not set";
  else if (!apiKey && !(explicitBase && isLocalBase(baseUrl))) reason = "OPENAI_API_KEY is not set";

  const usable = !reason;
  return {
    provider: usable ? "openai" : "extractive",
    providerName: providerNameFor(baseUrl),
    model: usable ? model : "docs-only",
    baseUrl,
    apiKey,
    reason,
    maxTokens: Number(env.ASK_TAB_MAX_TOKENS || 2048),
    temperature: Number(env.ASK_TAB_TEMPERATURE || 0.2),
    timeoutMs: Number(env.ASK_TAB_TIMEOUT_MS || 20000)
  };
}

/**
 * Human-readable name for the configured endpoint, so the widget and the health
 * check can say which provider is answering (OpenAI, NVIDIA NIM, Groq, ...).
 */
function providerNameFor(baseUrl) {
  let host = "";
  try {
    host = new URL(baseUrl).hostname.replace(/^www\./, "");
  } catch {
    return "openai-compatible";
  }
  if (host === "integrate.api.nvidia.com") return "NVIDIA NIM";
  if (host === "api.openai.com") return "OpenAI";
  if (host === "api.groq.com") return "Groq";
  if (host === "openrouter.ai") return "OpenRouter";
  if (host === "generativelanguage.googleapis.com") return "Google Gemini";
  if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(host)) return "local endpoint";
  return host || "openai-compatible";
}

async function* parseSse(response, extract) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const readFrame = (frame) => {
    const pieces = [];
    for (const line of frame.split(/\r?\n/)) {
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      let parsed;
      try {
        parsed = JSON.parse(payload);
      } catch {
        continue;
      }
      if (parsed && parsed.error) {
        const failure = new Error(`provider stream error: ${parsed.error.message || parsed.error}`);
        failure.detail = JSON.stringify(parsed.error).slice(0, 300);
        throw failure;
      }
      const text = extract(parsed);
      if (text) pieces.push(text);
    }
    return pieces;
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const frames = buffer.split(/\r?\n\r?\n/);
    buffer = frames.pop() ?? "";
    for (const frame of frames) {
      for (const text of readFrame(frame)) yield text;
    }
  }

  buffer += decoder.decode();
  // A stream can end without the trailing blank line that normally closes an
  // event. Flush the remainder so the last delta is never dropped.
  const tail = buffer.trim();
  if (tail) {
    for (const text of readFrame(tail)) yield text;
  }
}

const THINK_OPEN = "<think>";
const THINK_CLOSE = "</think>";

/** Longest suffix of `text` that could be the start of a think tag. */
function partialTagLength(text) {
  for (let size = Math.min(text.length, THINK_CLOSE.length - 1); size > 0; size--) {
    const tail = text.slice(-size);
    if (THINK_OPEN.startsWith(tail) || THINK_CLOSE.startsWith(tail)) return size;
  }
  return 0;
}

/**
 * Removes <think>…</think> reasoning from streamed text, including tags split
 * across chunks. Reasoning models sometimes emit it inline; it is never shown.
 */
function stripThinking() {
  let thinking = false;
  let carry = "";
  const push = (piece) => {
    let text = carry + piece;
    carry = "";
    let out = "";
    while (text.length) {
      if (thinking) {
        const end = text.indexOf(THINK_CLOSE);
        if (end === -1) {
          const keep = partialTagLength(text);
          carry = keep ? text.slice(-keep) : "";
          break;
        }
        text = text.slice(end + THINK_CLOSE.length);
        thinking = false;
      } else {
        const start = text.indexOf(THINK_OPEN);
        if (start === -1) {
          const keep = partialTagLength(text);
          out += text.slice(0, text.length - keep);
          carry = keep ? text.slice(-keep) : "";
          break;
        }
        out += text.slice(0, start);
        text = text.slice(start + THINK_OPEN.length);
        thinking = true;
      }
    }
    return out;
  };
  const flush = () => {
    const tail = thinking ? "" : carry;
    carry = "";
    return tail;
  };
  return { push, flush };
}

/**
 * One retry for a transient provider failure: a 429 or 5xx answer, a network
 * error, or no response headers within the timeout. Backoff is exponential with
 * full jitter so simultaneous readers do not retry in lockstep.
 */
const MAX_PROVIDER_ATTEMPTS = 2;
const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);

function retryDelay(attempt) {
  const base = 400 * 2 ** attempt;
  return base + Math.random() * base;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Waits before a retry, and gives up if the reader left during the wait. */
async function backoff(attempt, signal) {
  await sleep(retryDelay(attempt));
  if (signal?.aborted) {
    const error = new Error("aborted");
    error.name = "AbortError";
    throw error;
  }
}

/**
 * The caller's abort signal plus a deadline for the response headers. The
 * deadline is cleared as soon as the response arrives, so a long streamed
 * answer is not cut off by it.
 */
function linkAbort(signal, timeoutMs) {
  const controller = new AbortController();
  let timer = null;
  const onAbort = () => controller.abort(signal?.reason);
  if (signal) {
    if (signal.aborted) onAbort();
    else signal.addEventListener("abort", onAbort, { once: true });
  }
  if (Number.isFinite(timeoutMs) && timeoutMs > 0) {
    timer = setTimeout(() => {
      const error = new Error(`provider did not respond within ${timeoutMs} ms`);
      error.name = "TimeoutError";
      controller.abort(error);
    }, timeoutMs);
  }
  return {
    signal: controller.signal,
    stop() {
      if (timer) clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    }
  };
}

/**
 * Newer OpenAI-compatible models reject `max_tokens` (they want
 * `max_completion_tokens`) or any non-default `temperature`. Try the portable
 * request first, then adapt once or twice based on the provider's own error
 * instead of failing the whole answer.
 */
async function openChatStream(config, { system, messages, signal }) {
  const variants = [
    { completionTokens: false, omitTemperature: false },
    { completionTokens: true, omitTemperature: false },
    { completionTokens: true, omitTemperature: true }
  ];
  let lastError = null;
  for (const variant of variants) {
    const body = {
      model: config.model,
      stream: true,
      messages: [{ role: "system", content: system }, ...messages]
    };
    if (variant.completionTokens) body.max_completion_tokens = config.maxTokens;
    else body.max_tokens = config.maxTokens;
    if (!variant.omitTemperature) body.temperature = config.temperature;

    for (let attempt = 0; attempt < MAX_PROVIDER_ATTEMPTS; attempt++) {
      const link = linkAbort(signal, config.timeoutMs);
      let response = null;
      try {
        response = await fetch(`${config.baseUrl}/chat/completions`, {
          method: "POST",
          signal: link.signal,
          headers: {
            "content-type": "application/json",
            ...(config.apiKey ? { authorization: `Bearer ${config.apiKey}` } : {})
          },
          body: JSON.stringify(body)
        });
      } catch (error) {
        link.stop();
        // A reader who left is not a provider failure and must not be retried.
        if (signal?.aborted) throw error;
        lastError = error;
        if (attempt + 1 < MAX_PROVIDER_ATTEMPTS) {
          await backoff(attempt, signal);
          continue;
        }
        throw lastError;
      }
      link.stop();
      if (response.ok) return response;

      lastError = await httpError("provider", response);
      if (RETRYABLE_STATUS.has(response.status) && attempt + 1 < MAX_PROVIDER_ATTEMPTS) {
        await backoff(attempt, signal);
        continue;
      }
      break;
    }

    const retryable =
      (lastError?.status === 400 || lastError?.status === 422) &&
      /max_tokens|max_completion_tokens|temperature|unsupported (?:parameter|value)/i.test(lastError.detail || "");
    if (!retryable) break;
  }
  throw lastError;
}

async function* streamOpenAI(config, { system, messages, signal, hits, question = "", vocabulary }) {
  const response = await openChatStream(config, { system, messages, signal });
  const strip = stripThinking();
  let emitted = false;
  for await (const piece of parseSse(response, (event) => event.choices?.[0]?.delta?.content || "")) {
    const visible = strip.push(piece);
    if (visible) {
      emitted = true;
      yield visible;
    }
  }
  const trailing = strip.flush();
  if (trailing) {
    emitted = true;
    yield trailing;
  }

  // The model can finish with no visible text (for example, when a reasoning
  // model spends its whole token budget thinking). Answer from the retrieved
  // sections rather than leaving the reader with an empty reply.
  if (!emitted && hits?.length) {
    yield* streamExtractive(config, { hits, question, vocabulary });
  }
}

/**
 * Documentation-only mode. Deterministic, free and impossible to hallucinate
 * with: it quotes the best retrieved sections and links every one of them.
 */
async function* streamExtractive(_config, { hits, question = "", vocabulary }) {
  const text = renderExtractive(question, hits, { vocabulary });
  yield text || "I could not find anything in the ACE-DOCS pages that answers this. Try rephrasing with a product or API name (Ace ID, AIDC, Ace ID SDK, Ace ID CLI).";
}

async function httpError(scope, response) {
  let detail = "";
  try {
    detail = (await response.text()).slice(0, 300);
  } catch {
    /* ignore */
  }
  const error = new Error(`${scope} request failed (${response.status})`);
  error.status = response.status;
  error.detail = detail;
  return error;
}

const STREAMERS = {
  openai: streamOpenAI,
  extractive: streamExtractive
};

/** Returns { provider, model, mode, config, stream } for the resolved configuration. */
export function createProvider(env = {}) {
  const config = resolveProviderConfig(env);
  const streamer = STREAMERS[config.provider];
  return {
    provider: config.provider,
    providerName: config.providerName,
    model: config.model,
    mode: config.provider === "extractive" ? "docs-only" : "model",
    // Why the assistant fell back to docs-only answers (empty when a model is
    // configured). The health check and the widget show this instead of
    // silently quoting documentation.
    reason: config.reason,
    config,
    stream(options) {
      return streamer(config, options);
    }
  };
}
