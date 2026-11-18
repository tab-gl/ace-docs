/**
 * Provider-independent model adapter for ACE Assistant.
 *
 * Every provider is reduced to one async generator of text deltas, so the
 * endpoint, the prompt and the UI never learn which vendor answered.
 *
 *   openai     OpenAI and any OpenAI-compatible endpoint (Groq, OpenRouter,
 *              Together, Mistral, vLLM, Ollama, LM Studio, ...)
 *   anthropic  Anthropic Messages API
 *   gemini     Google Generative Language API
 *   extractive No model at all: answers from retrieved documentation only.
 *
 * Configure with ACE_ASSISTANT_PROVIDER / _MODEL / _BASE_URL / _API_KEY.
 */

const DEFAULTS = {
  openai: { baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  anthropic: { baseUrl: "https://api.anthropic.com", model: "claude-3-5-haiku-latest" },
  gemini: { baseUrl: "https://generativelanguage.googleapis.com/v1beta", model: "gemini-2.0-flash" },
  extractive: { baseUrl: "", model: "docs-only" }
};

const KNOWN_PROVIDERS = new Set(Object.keys(DEFAULTS));

function firstEnv(env, names) {
  for (const name of names) {
    const value = env[name];
    if (value && String(value).trim()) return String(value).trim();
  }
  return "";
}

/**
 * Resolves which provider to use without ever throwing. Missing keys are not
 * an error: the assistant degrades to documentation-only answers.
 */
export function resolveProviderConfig(env = {}) {
  const requested = String(env.ACE_ASSISTANT_PROVIDER || "auto").toLowerCase();
  const explicitKey = firstEnv(env, ["ACE_ASSISTANT_API_KEY"]);
  const explicitBase = firstEnv(env, ["ACE_ASSISTANT_BASE_URL"]);
  const explicitModel = firstEnv(env, ["ACE_ASSISTANT_MODEL"]);

  let provider;
  if (KNOWN_PROVIDERS.has(requested)) provider = requested;
  else if (explicitKey || explicitBase) provider = "openai";
  else if (firstEnv(env, ["GEMINI_API_KEY", "GOOGLE_API_KEY"])) provider = "gemini";
  else if (firstEnv(env, ["ANTHROPIC_API_KEY"])) provider = "anthropic";
  else if (firstEnv(env, ["OPENAI_API_KEY"])) provider = "openai";
  else provider = "extractive";

  const defaults = DEFAULTS[provider];
  let apiKey = explicitKey;
  if (!apiKey && provider === "gemini") apiKey = firstEnv(env, ["GEMINI_API_KEY", "GOOGLE_API_KEY"]);
  if (!apiKey && provider === "anthropic") apiKey = firstEnv(env, ["ANTHROPIC_API_KEY"]);
  if (!apiKey && provider === "openai") apiKey = firstEnv(env, ["OPENAI_API_KEY"]);

  // A keyless OpenAI-compatible endpoint (a local Ollama or vLLM) is valid.
  const localBase = explicitBase && /localhost|127\.0\.0\.1|0\.0\.0\.0/.test(explicitBase);
  const usable = provider === "extractive" || Boolean(apiKey) || Boolean(localBase);

  return {
    provider: usable ? provider : "extractive",
    requestedProvider: provider,
    model: explicitModel || defaults.model,
    baseUrl: (explicitBase || defaults.baseUrl).replace(/\/+$/, ""),
    apiKey,
    maxTokens: Number(env.ACE_ASSISTANT_MAX_TOKENS || 800),
    temperature: Number(env.ACE_ASSISTANT_TEMPERATURE || 0.2)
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

async function* streamAnthropic(config, { system, messages, signal }) {
  const response = await fetch(`${config.baseUrl}/v1/messages`, {
    method: "POST",
    signal,
    headers: {
      "content-type": "application/json",
      "anthropic-version": "2023-06-01",
      "x-api-key": config.apiKey
    },
    body: JSON.stringify({
      model: config.model,
      system,
      stream: true,
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      messages
    })
  });
  if (!response.ok) throw await httpError("provider", response);
  yield* parseSse(response, (event) =>
    event.type === "content_block_delta" ? event.delta?.text || "" : ""
  );
}

async function* streamGemini(config, { system, messages, signal }) {
  const url = `${config.baseUrl}/models/${encodeURIComponent(config.model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(config.apiKey)}`;
  const response = await fetch(url, {
    method: "POST",
    signal,
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      generationConfig: {
        temperature: config.temperature,
        maxOutputTokens: config.maxTokens
      },
      contents: messages.map((message) => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text: message.content }]
      }))
    })
  });
  if (!response.ok) throw await httpError("provider", response);
  yield* parseSse(response, (event) =>
    (event.candidates?.[0]?.content?.parts || []).map((part) => part.text || "").join("")
  );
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
  anthropic: streamAnthropic,
  gemini: streamGemini,
  extractive: streamExtractive
};

/** Returns { provider, model, mode, stream } for the resolved configuration. */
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
