import type { AIProviderResult } from "./types";

export async function generateWithMock(prompt: string, modelOverride?: string): Promise<AIProviderResult> {
  // Simulate network delay to make loading states visible
  await new Promise((resolve) => setTimeout(resolve, 800));

  const mockResponse = {
    flows: [
      "Login Flow",
      "Validation Flow"
    ],
    testCases: [
      {
        title: "Empty email validation",
        steps: [
          "Open login page",
          "Leave email field empty",
          "Click submit"
        ],
        expected: "Validation error appears"
      },
      {
        title: "Invalid password",
        steps: [
          "Enter valid email",
          "Enter wrong password",
          "Click submit"
        ],
        expected: "Authentication error shown"
      }
    ],
    edgeCases: [
      "Extremely long email string",
      "Special characters in password"
    ],
    playwrightScenarios: [
      "test('should fail login with empty email')",
      "test('should fail login with incorrect password')"
    ],
    coverageNotes: "Covers basic happy path blocks and common negative scenarios."
  };

  return {
    ok: true,
    provider: "mock",
    model: modelOverride || "mock-model",
    status: 200,
    text: JSON.stringify(mockResponse, null, 2),
    raw: mockResponse,
  };
}
