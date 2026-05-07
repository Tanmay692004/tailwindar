"use client";
import { useState } from "react";
import { OPENROUTER_ALLOWED_MODELS } from "@/lib/ai/models";

type ApiResponse = {
  success: boolean;
  result?: unknown;
  raw?: string;
  error?: string;
};

export default function TestInput() {
  const [input, setInput] = useState("");
  const [selectedModel, setSelectedModel] = useState<string>(OPENROUTER_ALLOWED_MODELS[0]);
  const [result, setResult] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateTests = async () => {
    setLoading(true);
    setError(null);
    setResult(undefined);

    try {
      const res = await fetch("/api/generate-tests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ input, model: selectedModel }),
      });

      const contentType = res.headers.get("content-type") || "";

      let payload: ApiResponse | null = null;
      if (contentType.includes("application/json")) {
        try {
          payload = (await res.json()) as ApiResponse;
        } catch (e) {
          // malformed JSON from server
          const txt = await res.text().catch(() => "");
          setError("Server returned malformed JSON");
          setResult(txt || "");
          return;
        }
      } else {
        // Non-JSON response - try to show text safely
        const txt = await res.text().catch(() => "");
        setError("Server did not return JSON");
        setResult(txt || "");
        return;
      }

      if (!payload) {
        setError("Empty server response");
        setResult("");
        return;
      }

      if (payload.success) {
        // Prefer structured result, otherwise raw
        const out = payload.result ?? payload.raw ?? "";
        setResult(typeof out === "string" ? out : JSON.stringify(out, null, 2));
      } else {
        setError(payload.error || "Failed to generate tests");
        setResult(payload.raw ? String(payload.raw) : "");
      }
    } catch (err: any) {
      setError(err?.message || "Network error");
      setResult("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      <div className="flex gap-2">
        <select 
          className="border p-2 rounded flex-1 text-sm bg-white" 
          value={selectedModel} 
          onChange={(e) => setSelectedModel(e.target.value)}
        >
          {OPENROUTER_ALLOWED_MODELS.map(model => (
            <option key={model} value={model}>{model.split('/')[1] || model}</option>
          ))}
        </select>
        <button
          onClick={generateTests}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50 text-sm font-medium transition-colors"
          disabled={loading || !input.trim()}
        >
          {loading ? "Running..." : "Generate"}
        </button>
      </div>

      <textarea
        className="w-full border p-3 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        rows={4}
        placeholder="Describe UI to generate tests for (e.g., Login form with email and password)..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      {error && (
        <div className="text-red-500 text-sm p-2 bg-red-50 rounded border border-red-100">{error}</div>
      )}

      {result && (
        <pre className="bg-gray-50 border p-4 rounded text-xs overflow-auto max-h-96 font-mono text-gray-800">
          {result}
        </pre>
      )}
    </div>
  );
}