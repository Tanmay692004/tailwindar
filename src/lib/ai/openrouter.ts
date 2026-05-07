import type { AIProviderResult } from "./types";
import { getModelName, getOpenRouterApiKey, validateModelName } from "./models";

type OpenRouterChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type OpenRouterChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message?: string;
  };
};

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

function extractResponseText(payload: unknown) {
  if (!payload || typeof payload !== "object") {
    return "";
  }

  const typedPayload = payload as OpenRouterChatCompletionResponse;
  return typedPayload.choices?.[0]?.message?.content?.trim() || "";
}

async function safeReadBody(response: Response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  try {
    return await response.text();
  } catch {
    return "";
  }
}

export async function generateWithOpenRouter(prompt: string, modelOverride?: string): Promise<AIProviderResult> {
  const apiKey = getOpenRouterApiKey();
  const model = modelOverride || getModelName();
  const modelValidation = validateModelName(model);

  if (!apiKey) {
    return {
      ok: false,
      provider: "openrouter",
      model,
      status: 500,
      text: "",
      code: "missing_api_key",
      error: "Missing OPENROUTER_API_KEY",
    };
  }

  if (!modelValidation.ok) {
    return {
      ok: false,
      provider: "openrouter",
      model,
      status: 400,
      text: "",
      code: modelValidation.code,
      error: modelValidation.error,
    };
  }

  const validatedModel = modelValidation.model;

  let response: Response;
  try {
    response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        "HTTP-Referer": process.env.OPENROUTER_HTTP_REFERER || "http://localhost:3000",
        "X-Title": process.env.OPENROUTER_APP_NAME || "AI TestPilot Pro",
      },
      body: JSON.stringify({
        model: validatedModel,
        messages: [{ role: "user", content: prompt } satisfies OpenRouterChatMessage],
        temperature: 0.2,
      }),
    });
  } catch (error) {
    return {
      ok: false,
      provider: "openrouter",
      model: validatedModel,
      status: 503,
      text: "",
      code: "network_error",
      error: error instanceof Error ? error.message : "Network failure calling OpenRouter",
    };
  }

  const body = await safeReadBody(response);

  if (!response.ok) {
    const message =
      (body && typeof body === "object" && "error" in body && typeof (body as OpenRouterChatCompletionResponse).error?.message === "string"
        ? (body as OpenRouterChatCompletionResponse).error?.message
        : "OpenRouter request failed") || "OpenRouter request failed";

    return {
      ok: false,
      provider: "openrouter",
      model: validatedModel,
      status: response.status,
      text: typeof body === "string" ? body : "",
      code: "provider_error",
      error: message,
      raw: body,
    };
  }

  const text = extractResponseText(body);

  if (!text) {
    return {
      ok: false,
      provider: "openrouter",
      model: validatedModel,
      status: 502,
      text: "",
      code: "empty_response",
      error: "OpenRouter returned an empty response",
      raw: body,
    };
  }

  return {
    ok: true,
    provider: "openrouter",
    model: validatedModel,
    status: 200,
    text,
    raw: body,
  };
}
