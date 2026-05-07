import type { AIProviderName } from "./types";

const SUPPORTED_PROVIDERS: AIProviderName[] = [
  "openrouter",
  "openai",
  "gemini",
  "claude",
  "groq",
  "deepseek",
  "llama",
];

export const OPENROUTER_ALLOWED_MODELS = [
  "google/gemma-2-9b-it:free",
  "deepseek/deepseek-r1:free",
  "qwen/qwen2.5-vl-32b-instruct:free",
] as const;

export type OpenRouterAllowedModel = (typeof OPENROUTER_ALLOWED_MODELS)[number];

export function getModelName() {
  return process.env.MODEL_NAME?.trim() || "";
}

export function getAllowedModels() {
  return [...OPENROUTER_ALLOWED_MODELS];
}

export function isAllowedModel(model: string) {
  return OPENROUTER_ALLOWED_MODELS.includes(model as OpenRouterAllowedModel);
}

export function validateModelName(model: string) {
  const normalizedModel = model.trim();

  if (!normalizedModel) {
    return {
      ok: false as const,
      error: "Missing MODEL_NAME",
      code: "missing_model" as const,
    };
  }

  if (!isAllowedModel(normalizedModel)) {
    return {
      ok: false as const,
      error: `Blocked model: ${normalizedModel}`,
      code: "blocked_model" as const,
    };
  }

  return {
    ok: true as const,
    model: normalizedModel,
  };
}

export function getConfiguredProvider(): AIProviderName {
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase();

  if (provider && SUPPORTED_PROVIDERS.includes(provider as AIProviderName)) {
    return provider as AIProviderName;
  }

  return "openrouter";
}

export function getOpenRouterApiKey() {
  return process.env.OPENROUTER_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim() || "";
}
