"use client";

import { useEffect, useRef, useState } from "react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { useStore } from "../../store/useStore";
import { initMermaid, renderMermaid } from "../../lib/mermaid";
import PreviewToolbar from "./PreviewToolbar";

const zoomFromState = (scale: number) => Math.round(scale * 100);

type PreviewPanelProps = {
  onOpenSettings: () => void;
};

export default function PreviewPanel({ onOpenSettings }: PreviewPanelProps) {
  const code = useStore((state) => state.renderedCode);
  const diagramType = useStore((state) => state.diagramType);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    initMermaid();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!code.trim()) {
      container.innerHTML = "";
      setError(null);
      return;
    }

    const typeRules: Record<string, RegExp> = {
      auto: /.*/i,
      flowchart: /^\s*graph\s+(TD|LR)\b/i,
      sequence: /^\s*sequenceDiagram\b/i,
      er: /^\s*erDiagram\b/i,
      class: /^\s*classDiagram\b/i,
      state: /^\s*stateDiagram-v2\b/i,
      mindmap: /^\s*mindmap\b/i
    };

    const render = async () => {
      try {
        setError(null);
        const rule = typeRules[diagramType] ?? typeRules.auto;
        if (!rule.test(code)) {
          throw new Error(
            `Диаграмма не соответствует выбранному типу: ${diagramType}.`
          );
        }
        await renderMermaid(code, container);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        container.innerHTML = "";
      }
    };

    render();
  }, [code]);

  useEffect(() => {
    if (!isFullscreen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isFullscreen]);

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-40 h-screen w-screen bg-slate-950"
          : "relative h-full w-full overflow-hidden"
      }
    >
      {error ? (
        <div className="absolute left-4 top-4 z-20 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </div>
      ) : null}
      <div className="absolute inset-0">
        <TransformWrapper
          minScale={0.4}
          maxScale={4}
          centerOnInit
          limitToBounds
          onZoomStop={(ref) => setZoomPercent(zoomFromState(ref.state.scale))}
          onWheelStop={(ref) => setZoomPercent(zoomFromState(ref.state.scale))}
          wrapperStyle={{
            width: isFullscreen ? "100vw" : "100%",
            height: isFullscreen ? "100vh" : "100%"
          }}
          contentStyle={{ width: "100%", height: "100%" }}
        >
          {({ zoomIn, zoomOut }) => (
            <>
              <PreviewToolbar
                zoomPercent={zoomPercent}
                onOpenSettings={onOpenSettings}
                onZoomIn={zoomIn}
                onZoomOut={zoomOut}
                onToggleFullscreen={() => setIsFullscreen((prev) => !prev)}
              />
              <TransformComponent
                wrapperClass="h-full w-full"
                contentClass="h-full w-full"
              >
                <div ref={containerRef} className="h-full w-full" />
              </TransformComponent>
            </>
          )}
        </TransformWrapper>
      </div>
    </div>
  );
}
