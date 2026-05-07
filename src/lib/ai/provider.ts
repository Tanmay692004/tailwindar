import { generateWithOpenRouter } from "./openrouter";
import { generateWithMock } from "./mock";
import { getConfiguredProvider } from "./models";
import type { AIProviderResult } from "./types";

export async function generateAIContent(prompt: string, modelOverride?: string): Promise<AIProviderResult> {
  if (process.env.USE_MOCK_AI === "true") {
    return generateWithMock(prompt, modelOverride);
  }

  const provider = getConfiguredProvider();

  switch (provider) {
    case "openrouter":
      return generateWithOpenRouter(prompt, modelOverride);
    default:
      return {
        ok: false,
        provider,
        model: modelOverride || process.env.MODEL_NAME?.trim() || "",
        status: 400,
        text: "",
        error: `Unsupported provider: ${provider}`,
      };
  }
}
