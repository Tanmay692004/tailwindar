export { sanitizeAiResponse as sanitizeGeminiResponse } from "@/lib/ai/sanitizeResponse";

// Backward-compatible shim kept so older imports do not break during the
// provider migration. It now routes through the centralized AI provider.
export const ai = {
  models: {
    generateContent: async ({ contents }: { contents: string }) => {
      const { generateAIContent } = await import("@/lib/ai/provider");
      const result = await generateAIContent(contents);

      return {
        text: result.text,
        provider: result.provider,
        model: result.model,
        raw: result.raw,
      };
    },
  },
};