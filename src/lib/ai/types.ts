export type AIProviderName =
  | "openrouter"
  | "openai"
  | "gemini"
  | "claude"
  | "groq"
  | "deepseek"
  | "llama"
  | "mock";

export type AIRequestOptions = {
  provider?: AIProviderName;
  model?: string;
  temperature?: number;
  maxTokens?: number;
};

export type AIErrorCode =
  | "missing_api_key"
  | "missing_model"
  | "unsupported_provider"
  | "blocked_model"
  | "network_error"
  | "provider_error"
  | "empty_response"
  | "malformed_response";

export type AIProviderResult = {
  ok: boolean;
  provider: AIProviderName;
  model: string;
  status: number;
  text: string;
  error?: string;
  code?: AIErrorCode;
  raw?: unknown;
};
