export type SanitizedResponse = {
  rawText: string;
  cleanedText: string;
  json: unknown | null;
  isValidJson: boolean;
  error?: string;
};

function safeStringify(value: unknown) {
  if (typeof value === "string") {
    return value;
  }

  try {
    return JSON.stringify(value ?? "");
  } catch {
    return String(value ?? "");
  }
}

function extractBalancedJsonCandidate(text: string) {
  const startIndex = text.search(/[\[{]/);

  if (startIndex < 0) {
    return "";
  }

  let openChar = text[startIndex];
  let closeChar = openChar === "{" ? "}" : "]";
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = startIndex; index < text.length; index += 1) {
    const char = text[index];

    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }

      if (char === "\\") {
        escaped = true;
        continue;
      }

      if (char === '"') {
        inString = false;
      }

      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === openChar) {
      depth += 1;
    } else if (char === closeChar) {
      depth -= 1;

      if (depth === 0) {
        return text.slice(startIndex, index + 1);
      }
    }
  }

  return "";
}

function tryParseJson(candidate: string) {
  if (!candidate.trim()) {
    return null;
  }

  try {
    return JSON.parse(candidate);
  } catch {
    return null;
  }
}

export function sanitizeAiResponse(text: unknown): SanitizedResponse {
  const rawText = safeStringify(text);

  if (!rawText.trim()) {
    return {
      rawText,
      cleanedText: "",
      json: null,
      isValidJson: false,
      error: "Empty AI response",
    };
  }

  const cleanedText = rawText
    .replace(/```(?:json|javascript|js)?\s*([\s\S]*?)```/gi, "$1")
    .trim();

  const directJson = tryParseJson(cleanedText);
  if (directJson !== null) {
    return {
      rawText,
      cleanedText,
      json: directJson,
      isValidJson: true,
    };
  }

  const extractedCandidate = extractBalancedJsonCandidate(cleanedText);
  const extractedJson = tryParseJson(extractedCandidate);
  if (extractedJson !== null) {
    return {
      rawText,
      cleanedText: extractedCandidate,
      json: extractedJson,
      isValidJson: true,
    };
  }

  return {
    rawText,
    cleanedText,
    json: null,
    isValidJson: false,
    error: "Could not parse JSON from AI response",
  };
}
