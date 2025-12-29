import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

let mermaidReady = false;

function ensureMermaidInitialized() {
  if (mermaidReady) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    securityLevel: "loose",
    themeVariables: {
      fontFamily: "ui-sans-serif, system-ui"
    }
  });
  mermaidReady = true;
}

type DiagramPreviewProps = {
  code: string;
};

export default function DiagramPreview({ code }: DiagramPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const renderSeq = useRef(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ensureMermaidInitialized();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!code.trim()) {
      container.innerHTML = "";
      setError(null);
      return;
    }

    const sequence = ++renderSeq.current;

    const render = async () => {
      try {
        setError(null);
        await mermaid.parse(code);
        const renderId = `diagram-${Date.now()}-${sequence}`;
        const { svg, bindFunctions } = await mermaid.render(renderId, code);

        if (sequence !== renderSeq.current) return;
        container.innerHTML = svg;
        bindFunctions?.(container);
      } catch (err) {
        if (sequence !== renderSeq.current) return;
        const message = err instanceof Error ? err.message : String(err);
        setError(message);
        container.innerHTML = "";
      }
    };

    render();
  }, [code]);

  return (
    <div className="flex h-full flex-col gap-3">
      {error ? (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}
      <div
        ref={containerRef}
        className="min-h-[240px] w-full overflow-auto rounded-md border border-ink/10 bg-white p-4"
      />
    </div>
  );
}
