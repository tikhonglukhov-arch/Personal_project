"use client";

import type { DiagramType } from "../../lib/prompts";
import { WifiOff } from "lucide-react";

type ChatHeaderProps = {
  diagramType: DiagramType;
  onDiagramTypeChange: (value: DiagramType) => void;
  needsApiKey: boolean;
};

export default function ChatHeader({
  diagramType,
  onDiagramTypeChange,
  needsApiKey
}: ChatHeaderProps) {
  return (
    <header className="flex flex-none items-center justify-between p-4 border-b border-white/10 text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
      <div className="flex items-center gap-3">
        <span>AI Chat</span>
        {needsApiKey ? (
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-red-300/90">
            <WifiOff className="h-3.5 w-3.5" />
            <span>You need to get OpenRouter key</span>
          </div>
        ) : null}
      </div>
      <select
        className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-white outline-none"
        value={diagramType}
        onChange={(event) => onDiagramTypeChange(event.target.value as DiagramType)}
      >
        <option value="auto">Auto</option>
        <option value="flowchart">Flowchart</option>
        <option value="sequence">Sequence</option>
        <option value="er">ER</option>
        <option value="class">Class</option>
        <option value="state">State</option>
        <option value="mindmap">Mindmap</option>
      </select>
    </header>
  );
}
