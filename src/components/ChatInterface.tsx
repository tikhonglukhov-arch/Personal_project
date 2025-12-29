import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useSettingsStore } from "../stores/settingsStore";

type ChatInterfaceProps = {
  onDiagramGenerated: (diagram: string) => void;
};

type GenerateArgs = {
  prompt: string;
  model: string;
};

type ProxyRequest = {
  provider: "openai" | "anthropic" | "custom";
  api_key: string;
  base_url?: string;
  model: string;
  prompt: string;
};

const API_KEY_STORAGE = "neurograph.apiKey";

function extractMermaid(text: string): string {
  const fencedMatch = text.match(/```mermaid\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }

  const fallback = text.trim();
  if (!fallback) {
    throw new Error("No Mermaid content found in the response.");
  }

  return fallback;
}

export default function ChatInterface({ onDiagramGenerated }: ChatInterfaceProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { provider, model, baseUrl, diagramType, setDiagramType } = useSettingsStore();

  const handleSubmit = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    if (provider !== "ollama") {
      const key = localStorage.getItem(API_KEY_STORAGE) ?? "";
      if (!key.trim()) {
        setError("API key is required for cloud providers.");
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      const effectivePrompt =
        diagramType === "auto"
          ? prompt
          : `${prompt}\n\nUse Mermaid ${diagramType} diagram syntax.`;
      const response =
        provider === "ollama"
          ? await invoke<string>("generate_diagram", {
              prompt: effectivePrompt,
              model
            } satisfies GenerateArgs)
          : await invoke<string>("send_proxy_request", {
              request: {
                provider,
                api_key: localStorage.getItem(API_KEY_STORAGE) ?? "",
                base_url: baseUrl.trim() ? baseUrl.trim() : undefined,
                model,
                prompt: effectivePrompt
              } satisfies ProxyRequest
            });
      const diagram = extractMermaid(response);
      onDiagramGenerated(diagram);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-md border border-ink/10 bg-white p-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <input
          className="flex-1 rounded-md border border-ink/10 bg-paper px-3 py-2 text-sm outline-none"
          placeholder="Describe the diagram you want..."
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
        />
        <select
          className="w-full rounded-md border border-ink/10 bg-paper px-3 py-2 text-sm outline-none md:w-36"
          value={diagramType}
          onChange={(event) => setDiagramType(event.target.value as typeof diagramType)}
        >
          <option value="auto">Auto</option>
          <option value="flowchart">Flowchart</option>
          <option value="sequence">Sequence</option>
          <option value="class">Class</option>
          <option value="state">State</option>
        </select>
        <button
          className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Generating..." : "Generate"}
        </button>
      </div>
      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      ) : null}
    </div>
  );
}
