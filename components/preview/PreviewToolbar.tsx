"use client";

import { Maximize2, Minus, Plus, Settings } from "lucide-react";

type PreviewToolbarProps = {
  zoomPercent: number;
  onOpenSettings: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleFullscreen: () => void;
};

export default function PreviewToolbar({
  zoomPercent,
  onOpenSettings,
  onZoomIn,
  onZoomOut,
  onToggleFullscreen
}: PreviewToolbarProps) {
  return (
    <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
      <div className="rounded-md border border-white/10 bg-black/40 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70">
        {zoomPercent}%
      </div>
      <button
        className="rounded-md border border-white/10 bg-white/5 p-1 text-white/70 hover:border-white/30"
        onClick={onOpenSettings}
        aria-label="Open settings"
      >
        <Settings className="h-4 w-4" />
      </button>
      <button
        className="rounded-md border border-white/10 bg-white/5 p-1 text-white/70 hover:border-white/30"
        onClick={onZoomOut}
        aria-label="Zoom out"
      >
        <Minus className="h-4 w-4" />
      </button>
      <button
        className="rounded-md border border-white/10 bg-white/5 p-1 text-white/70 hover:border-white/30"
        onClick={onZoomIn}
        aria-label="Zoom in"
      >
        <Plus className="h-4 w-4" />
      </button>
      <button
        className="rounded-md border border-white/10 bg-white/5 p-1 text-white/70 hover:border-white/30"
        onClick={onToggleFullscreen}
        aria-label="Toggle fullscreen"
      >
        <Maximize2 className="h-4 w-4" />
      </button>
    </div>
  );
}
