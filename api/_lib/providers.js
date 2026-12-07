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
 * Optional tuning: ASK_TAB_MAX_TOKENS (default 800), ASK_TAB_TEMPERATURE (default 0.2).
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
    model: usable ? model : "docs-only",
    baseUrl,
    apiKey,
    reason,
    maxTokens: Number(env.ASK_TAB_MAX_TOKENS || 800),
    temperature: Number(env.ASK_TAB_TEMPERATURE || 0.2)
  };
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

async function* streamOpenAI(config, { system, messages, signal }) {
  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    signal,
    headers: {
      "content-type": "application/json",
      ...(config.apiKey ? { authorization: `Bearer ${config.apiKey}` } : {})
    },
    body: JSON.stringify({
      model: config.model,
      stream: true,
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      messages: [{ role: "system", content: system }, ...messages]
    })
  });
  if (!response.ok) throw await httpError("provider", response);
  yield* parseSse(response, (event) => event.choices?.[0]?.delta?.content || "");
}

/**
 * Documentation-only mode. Deterministic, free and impossible to hallucinate
 * with: it quotes the best retrieved sections and links every one of them.
 */
async function* streamExtractive(_config, { hits }) {
  const top = hits.slice(0, 3);
  if (!top.length) {
    yield "I could not find anything in the ACE-DOCS pages that answers this. Try rephrasing with a product or API name (Typace, Ace ID SDK, Ace ID CLI).";
    return;
  }
  yield "Here is what the documentation says. Live model answers are disabled, so this is quoted directly from the docs.\n\n";
  for (const [position, hit] of top.entries()) {
    const body = hit.chunk.text.replace(/\s+/g, " ").trim();
    const trimmed = body.length > 520 ? `${body.slice(0, 520).trim()}…` : body;
    yield `**[${position + 1}] ${hit.chunk.title} › ${hit.chunk.heading}**\n\n${trimmed}\n\n`;
  }
  yield "Open the numbered sources below for the full section.";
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
    model: config.model,
    mode: config.provider === "extractive" ? "docs-only" : "model",
    config,
    stream(options) {
      return streamer(config, options);
    }
  };
}
