import {
  parseAiJson,
  type AiImprovement,
  type ImproveRequestPayload,
} from "./ai-types";

export class ProviderError extends Error {
  status: number;
  code:
    | "MISSING_KEY"
    | "RATE_LIMITED"
    | "INVALID_RESPONSE"
    | "PROVIDER_ERROR"
    | "NETWORK_ERROR";
  provider: "groq" | "gemini";

  constructor(
    message: string,
    provider: "groq" | "gemini",
    code: ProviderError["code"],
    status = 502,
  ) {
    super(message);
    this.name = "ProviderError";
    this.provider = provider;
    this.code = code;
    this.status = status;
  }
}

export interface ProviderConfig {
  groqApiKey?: string;
  groqModel?: string;
  geminiApiKey?: string;
  geminiModel?: string;
  fetchFn?: typeof fetch;
}

export interface ImproveResult {
  data: AiImprovement;
  provider: "groq" | "gemini";
}

const DEFAULT_GROQ_MODEL = "openai/gpt-oss-120b";
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash-lite";

function buildSystemPrompt(): string {
  return [
    "You are an expert ATS resume editor and career reviewer.",
    "STRICT HONESTY RULES (never violate):",
    "1. Only improve phrasing, clarity, structure, and action verbs for facts ALREADY present in the resume.",
    "2. NEVER invent experience, companies, job titles, degrees, certifications, tools, or numbers/percentages/metrics.",
    "3. If a bullet lacks metrics, strengthen its action verb and clarity WITHOUT fabricating numbers.",
    "4. Preserve any privacy placeholders such as {{NAME}}, {{EMAIL}}, {{PHONE}}, {{LINK_1}} exactly as written, and NEVER invent new placeholders.",
    "5. Return ONLY a valid JSON object matching the exact schema requested — no markdown fences, no commentary outside JSON.",
  ].join("\n");
}

function buildUserPrompt(payload: ImproveRequestPayload): string {
  const roleHint = payload.targetRole?.trim()
    ? `Target role context: ${payload.targetRole.trim()}\n\n`
    : "";

  const bulletsHint =
    payload.bullets && payload.bullets.length > 0
      ? `\n\nBullets to consider rewriting (copy each exact "id" and "original" string when returning an improved version; skip bullets that are already strong):\n${JSON.stringify(payload.bullets)}`
      : "";

  const taskInstruction =
    payload.taskType === "build"
      ? "Task: Review this in-progress resume built from scratch. Score it, point out missing sections and useful skills relevant to the content already shown, polish the summary, and sharpen any existing bullets."
      : payload.taskType === "bullet"
        ? "Task: Focus heavily on rewriting the provided bullet points to be concise, clear, and action-oriented without inventing metrics or facts."
        : "Task: Perform a full ATS and clarity review of this anonymized resume in a single pass.";

  return `${taskInstruction}
${roleHint}Return JSON with EXACTLY these keys:
{
  "score": integer from 0 to 100,
  "scoreReasons": array of 3-6 short, specific reasons explaining the score,
  "improvedSummary": improved professional summary string (empty string if no summary exists and insufficient info to write one without inventing facts),
  "improvedBullets": array of { "id": string, "original": string, "improved": string, "reason": string } (include only bullets that genuinely improve; up to 10 bullets),
  "missingSections": array of missing standard resume sections (e.g. "Summary", "Skills", "Projects", "Education", "Certifications"),
  "suggestedSkills": array of concise skill suggestions closely related to what is already on the resume (not random unrelated tech)
}

Anonymized resume text:
"""
${payload.maskedText}
"""${bulletsHint}`;
}

async function callGroq(
  payload: ImproveRequestPayload,
  apiKey: string,
  model: string,
  fetchFn: typeof fetch,
): Promise<AiImprovement> {
  let response: Response;
  try {
    response = await fetchFn("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildSystemPrompt() },
          { role: "user", content: buildUserPrompt(payload) },
        ],
      }),
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw new ProviderError(
      "Could not reach the primary AI provider.",
      "groq",
      "NETWORK_ERROR",
      502,
    );
  }

  if (response.status === 429) {
    throw new ProviderError(
      "Primary AI provider rate limit reached. Please wait a moment and retry.",
      "groq",
      "RATE_LIMITED",
      429,
    );
  }

  if (response.status === 401 || response.status === 403) {
    throw new ProviderError(
      "Primary AI API key is invalid or unauthorized.",
      "groq",
      "PROVIDER_ERROR",
      500,
    );
  }

  if (!response.ok) {
    throw new ProviderError(
      `Primary AI provider returned HTTP ${response.status}.`,
      "groq",
      "PROVIDER_ERROR",
      502,
    );
  }

  let body: { choices?: Array<{ message?: { content?: string } }> };
  try {
    body = (await response.json()) as typeof body;
  } catch {
    throw new ProviderError(
      "Primary AI provider returned unreadable JSON.",
      "groq",
      "INVALID_RESPONSE",
      502,
    );
  }

  const content = body.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new ProviderError(
      "Primary AI provider returned an empty response.",
      "groq",
      "INVALID_RESPONSE",
      502,
    );
  }

  try {
    return parseAiJson(content);
  } catch {
    throw new ProviderError(
      "Primary AI provider returned invalid structured output.",
      "groq",
      "INVALID_RESPONSE",
      502,
    );
  }
}

async function callGemini(
  payload: ImproveRequestPayload,
  apiKey: string,
  model: string,
  fetchFn: typeof fetch,
): Promise<AiImprovement> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  let response: Response;
  try {
    response = await fetchFn(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildSystemPrompt() }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: buildUserPrompt(payload) }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw new ProviderError(
      "Could not reach the fallback AI provider.",
      "gemini",
      "NETWORK_ERROR",
      502,
    );
  }

  if (response.status === 429) {
    throw new ProviderError(
      "Fallback AI provider rate limit reached. Please wait a moment and retry.",
      "gemini",
      "RATE_LIMITED",
      429,
    );
  }

  if (response.status === 401 || response.status === 403) {
    throw new ProviderError(
      "Fallback AI API key is invalid or unauthorized.",
      "gemini",
      "PROVIDER_ERROR",
      500,
    );
  }

  if (!response.ok) {
    throw new ProviderError(
      `Fallback AI provider returned HTTP ${response.status}.`,
      "gemini",
      "PROVIDER_ERROR",
      502,
    );
  }

  let body: {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  try {
    body = (await response.json()) as typeof body;
  } catch {
    throw new ProviderError(
      "Fallback AI provider returned unreadable JSON.",
      "gemini",
      "INVALID_RESPONSE",
      502,
    );
  }

  const content = body.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content || typeof content !== "string") {
    throw new ProviderError(
      "Fallback AI provider returned an empty response.",
      "gemini",
      "INVALID_RESPONSE",
      502,
    );
  }

  try {
    return parseAiJson(content);
  } catch {
    throw new ProviderError(
      "Fallback AI provider returned invalid structured output.",
      "gemini",
      "INVALID_RESPONSE",
      502,
    );
  }
}

/**
 * Calls Groq (primary) with automatic single retry using Gemini Flash-Lite (fallback).
 * Never logs resume text or API keys.
 */
export async function runImproveWithFallback(
  payload: ImproveRequestPayload,
  config: ProviderConfig,
): Promise<ImproveResult> {
  const groqKey = config.groqApiKey?.trim();
  const geminiKey = config.geminiApiKey?.trim();
  const groqModel = config.groqModel?.trim() || DEFAULT_GROQ_MODEL;
  const geminiModel = config.geminiModel?.trim() || DEFAULT_GEMINI_MODEL;
  const fetchFn = config.fetchFn ?? fetch;

  if (!groqKey && !geminiKey) {
    throw new ProviderError(
      "Server AI configuration missing: set GROQ_API_KEY (and optionally GEMINI_API_KEY for fallback) in your environment variables.",
      "groq",
      "MISSING_KEY",
      503,
    );
  }

  let groqError: ProviderError | null = null;

  if (groqKey) {
    try {
      const data = await callGroq(payload, groqKey, groqModel, fetchFn);
      return { data, provider: "groq" };
    } catch (err) {
      groqError =
        err instanceof ProviderError
          ? err
          : new ProviderError(
              "Primary AI provider failed.",
              "groq",
              "PROVIDER_ERROR",
              502,
            );
    }
  }

  // Fallback once to Gemini Flash-Lite if configured
  if (geminiKey) {
    try {
      const data = await callGemini(payload, geminiKey, geminiModel, fetchFn);
      return { data, provider: "gemini" };
    } catch (err) {
      const geminiError =
        err instanceof ProviderError
          ? err
          : new ProviderError(
              "Fallback AI provider failed.",
              "gemini",
              "PROVIDER_ERROR",
              502,
            );

      if (groqError?.code === "RATE_LIMITED" && geminiError.code === "RATE_LIMITED") {
        throw new ProviderError(
          "Both AI providers are temporarily rate-limited. Please wait about 30–60 seconds and try again.",
          "gemini",
          "RATE_LIMITED",
          429,
        );
      }

      if (groqError) {
        throw new ProviderError(
          "Both AI providers failed to return a valid analysis. Please try again in a moment. Your resume content was not changed.",
          "gemini",
          geminiError.code === "RATE_LIMITED" ? "RATE_LIMITED" : "PROVIDER_ERROR",
          geminiError.status === 429 ? 429 : 502,
        );
      }

      throw geminiError;
    }
  }

  // Only Groq was configured and it failed
  throw groqError!;
}
