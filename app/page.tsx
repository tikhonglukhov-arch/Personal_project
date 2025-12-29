"use client";

import { useState } from "react";
import ChatPanel from "../components/chat/ChatPanel";
import CodeEditor from "../components/editor/CodeEditor";
import PreviewPanel from "../components/preview/PreviewPanel";
import SettingsModal from "../components/settings/SettingsModal";
import { useStore } from "../store/useStore";
import { extractMermaidBlock } from "../lib/chat";

export default function HomePage() {
  const code = useStore((state) => state.code);
  const setCode = useStore((state) => state.setCode);
  const setRenderedCode = useStore((state) => state.setRenderedCode);
  const apiKey = useStore((state) => state.apiKey);
  const model = useStore((state) => state.model);
  const diagramType = useStore((state) => state.diagramType);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [fixLoading, setFixLoading] = useState(false);
  const [fixError, setFixError] = useState<string | null>(null);

  const handleFix = async () => {
    if (!apiKey.trim()) {
      setFixError("OpenRouter key required.");
      return;
    }
    setFixError(null);
    setFixLoading(true);

    try {
      const response = await fetch("/api/fix", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-OpenRouter-Key": apiKey
        },
        body: JSON.stringify({
          code,
          diagramType,
          model
        })
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Fix failed (${response.status})`);
      }

      const data = (await response.json()) as { text?: string };
      const mermaid = extractMermaidBlock(data.text ?? "");
      if (!mermaid) {
        throw new Error("No Mermaid code in response.");
      }
      setCode(mermaid);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setFixError(message);
    } finally {
      setFixLoading(false);
    }
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 text-white">
      <div className="grid h-full grid-cols-[1.25fr_1.75fr_2fr] gap-0">
        <div className="h-full border-r border-white/10 overflow-hidden">
          <ChatPanel />
        </div>
        <div className="h-full border-r border-white/10 overflow-hidden">
          <div className="flex h-full flex-col overflow-hidden">
            <header className="flex flex-none items-center justify-between px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
              <span>Mermaid Code</span>
              <div className="flex items-center gap-2">
                {fixError ? (
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-red-300/90">
                    {fixError}
                  </span>
                ) : null}
                <button
                  className="rounded-md border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70 hover:border-white/30 disabled:opacity-60"
                  onClick={handleFix}
                  disabled={fixLoading}
                >
                  {fixLoading ? "Fixing" : "Fix"}
                </button>
                <button
                  className="rounded-md border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70 hover:border-white/30"
                  onClick={() => setRenderedCode(code)}
                >
                  Build
                </button>
              </div>
            </header>
            <div className="flex-1 min-h-0 overflow-y-auto">
              <CodeEditor value={code} onChange={setCode} />
            </div>
          </div>
        </div>
        <div className="h-full">
          <PreviewPanel onOpenSettings={() => setSettingsOpen(true)} />
        </div>
      </div>
      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
