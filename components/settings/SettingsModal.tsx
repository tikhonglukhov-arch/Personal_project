"use client";

import { useEffect, useState } from "react";
import { useStore } from "../../store/useStore";
import { DEFAULT_FREE_MODEL } from "../../lib/openrouter";

type SettingsModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const apiKey = useStore((state) => state.apiKey);
  const setApiKey = useStore((state) => state.setApiKey);
  const model = useStore((state) => state.model);
  const setModel = useStore((state) => state.setModel);
  const [models, setModels] = useState<Array<{ id: string; name: string }>>([]);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [modelsError, setModelsError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let isCancelled = false;

    const loadModels = async () => {
      setModelsLoading(true);
      setModelsError(null);
      try {
        const response = await fetch("/api/models");
        if (!response.ok) {
          const text = await response.text();
          throw new Error(text || "Failed to load models.");
        }
        const data = (await response.json()) as {
          models?: Array<{ id: string; name: string }>;
        };
        const list = data.models ?? [];
        if (!isCancelled) {
          setModels(list);
        }
      } catch (err) {
        if (!isCancelled) {
          const message = err instanceof Error ? err.message : String(err);
          setModelsError(message);
        }
      } finally {
        if (!isCancelled) {
          setModelsLoading(false);
        }
      }
    };

    void loadModels();
    return () => {
      isCancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (models.length === 0) return;
    if (!models.some((item) => item.id === model)) {
      setModel(models[0]?.id ?? DEFAULT_FREE_MODEL);
    }
  }, [models, model, setModel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-md rounded-lg border border-white/10 bg-slate-900 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-white/70">
            Settings
          </h2>
          <button
            className="text-xs text-white/60 hover:text-white"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <div className="mt-4 space-y-2">
          <label className="text-xs uppercase tracking-[0.2em] text-white/50">
            OpenRouter API Key
          </label>
          <input
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
            type="password"
            placeholder="sk-or-..."
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
          />
        </div>
        <div className="mt-4 space-y-2">
          <label className="text-xs uppercase tracking-[0.2em] text-white/50">
            Model
          </label>
          <select
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
            value={model}
            onChange={(event) => setModel(event.target.value)}
            disabled={modelsLoading}
          >
            {modelsLoading ? (
              <option value={model}>Loading free models...</option>
            ) : null}
            {modelsError ? (
              <option value={model}>Failed to load models</option>
            ) : null}
            {!modelsLoading && !modelsError && models.length === 0 ? (
              <option value={model}>No free models available</option>
            ) : null}
            {models.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          {modelsError ? (
            <p className="text-xs text-red-300/80">{modelsError}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
