import { generateAIContent } from "@/lib/ai/provider";
import { sanitizeAiResponse } from "@/lib/ai/sanitizeResponse";

type GenerateTestsApiResponse = {
  success: boolean;
  provider?: string;
  model?: string;
  result?: unknown;
  raw?: string;
  error?: string;
  code?: string;
};

function buildPrompt(input: string) {
  return [
    "You are a senior QA engineer.",
    "",
    "Given this UI:",
    input,
    "",
    "Generate a JSON object with these fields:",
    "- testCases: array of high-coverage test cases",
    "- edgeCases: array of edge cases",
    "- playwrightScenarios: array of future Playwright automation scenarios",
    "- coverageNotes: short summary of what is covered",
    "",
    "Avoid duplicates. Return JSON only.",
  ].join("\n");
}

export async function POST(req: Request) {
  const fallbackResponse: GenerateTestsApiResponse = { success: false };

  try {
    let body: unknown = {};

    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const input = typeof (body as { input?: unknown }).input === "string" ? (body as { input: string }).input : "";
    const model = typeof (body as { model?: unknown }).model === "string" ? (body as { model: string }).model : undefined;
    const prompt = buildPrompt(input);

    const aiResult = await generateAIContent(prompt, model);
    const sanitized = sanitizeAiResponse(aiResult.text);

    if (!aiResult.ok) {
      return Response.json(
        {
          ...fallbackResponse,
          provider: aiResult.provider,
          model: aiResult.model,
          raw: aiResult.text,
          code: aiResult.code,
          error: aiResult.error || sanitized.error || "Failed to generate tests",
        },
        { status: aiResult.status || 500 }
      );
    }

    return Response.json(
      {
        success: sanitized.isValidJson,
        provider: aiResult.provider,
        model: aiResult.model,
        result: sanitized.isValidJson ? sanitized.json : aiResult.text,
        raw: sanitized.rawText,
        code: sanitized.isValidJson ? undefined : "malformed_response",
        error: sanitized.isValidJson ? undefined : sanitized.error,
      },
      { status: sanitized.isValidJson ? 200 : 502 }
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        ...fallbackResponse,
        error: error instanceof Error ? error.message : "Failed to generate tests",
      },
      { status: 500 }
    );
  }
}