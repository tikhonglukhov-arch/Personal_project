import { useEffect, useState } from "react";
import { useSettingsStore, type DiagramType, type Provider } from "../stores/settingsStore";

const API_KEY_STORAGE = "neurograph.apiKey";

type SettingsModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const providerOptions: { value: Provider; label: string }[] = [
  { value: "ollama", label: "Ollama (Local)" },
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
  { value: "custom", label: "Custom (OpenAI Compatible)" }
];

const modelOptions: Record<Provider, string[]> = {
  ollama: ["llama3", "mistral", "qwen2"],
  openai: ["gpt-4o", "gpt-4o-mini", "gpt-4.1"],
  anthropic: ["claude-3-5-sonnet", "claude-3-5-haiku", "claude-3-opus"],
  custom: ["gpt-4o", "gpt-4o-mini"]
};

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const {
    provider,
    model,
    baseUrl,
    diagramType,
    setProvider,
    setModel,
    setBaseUrl,
    setDiagramType
  } = useSettingsStore();
  const [apiKey, setApiKey] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const stored = localStorage.getItem(API_KEY_STORAGE) ?? "";
    setApiKey(stored);
  }, [isOpen]);

  useEffect(() => {
    const options = modelOptions[provider];
    if (!options.includes(model)) {
      setModel(options[0]);
    }
  }, [provider, model, setModel]);

  if (!isOpen) {
    return null;
  }

  const handleApiKeyChange = (value: string) => {
    setApiKey(value);
    if (value.trim()) {
      localStorage.setItem(API_KEY_STORAGE, value);
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-lg rounded-lg border border-ink/10 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">Settings</h2>
          <button
            className="rounded-md px-2 py-1 text-sm text-ink/60 hover:text-ink"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <div className="mt-4 flex flex-col gap-3">
          <label className="text-sm font-medium text-ink/80">Diagram Type</label>
          <select
            className="rounded-md border border-ink/10 bg-paper px-3 py-2 text-sm outline-none"
            value={diagramType}
            onChange={(event) => setDiagramType(event.target.value as DiagramType)}
          >
            <option value="auto">Auto</option>
            <option value="flowchart">Flowchart</option>
            <option value="sequence">Sequence</option>
            <option value="class">Class</option>
            <option value="state">State</option>
          </select>

          <label className="text-sm font-medium text-ink/80">Provider</label>
          <select
            className="rounded-md border border-ink/10 bg-paper px-3 py-2 text-sm outline-none"
            value={provider}
            onChange={(event) => setProvider(event.target.value as Provider)}
          >
            {providerOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <label className="text-sm font-medium text-ink/80">API Key</label>
          <input
            className="rounded-md border border-ink/10 bg-paper px-3 py-2 text-sm outline-none"
            type="password"
            placeholder={provider === "ollama" ? "Not required for Ollama" : "sk-..."}
            value={apiKey}
            onChange={(event) => handleApiKeyChange(event.target.value)}
          />

          <label className="text-sm font-medium text-ink/80">Model</label>
          <select
            className="rounded-md border border-ink/10 bg-paper px-3 py-2 text-sm outline-none"
            value={model}
            onChange={(event) => setModel(event.target.value)}
          >
            {modelOptions[provider].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          {provider === "custom" ? (
            <>
              <label className="text-sm font-medium text-ink/80">Base URL</label>
              <input
                className="rounded-md border border-ink/10 bg-paper px-3 py-2 text-sm outline-none"
                placeholder="https://api.yourdomain.com"
                value={baseUrl}
                onChange={(event) => setBaseUrl(event.target.value)}
              />
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
