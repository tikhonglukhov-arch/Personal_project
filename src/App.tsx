import { useState } from "react";
import ChatInterface from "./components/ChatInterface";
import DiagramPreview from "./components/DiagramPreview";
import SettingsModal from "./components/SettingsModal";

const DEFAULT_CODE = `graph TD
  A[Start] --> B{Decision}
  B -->|Yes| C[Do thing]
  B -->|No| D[Do other]
  C --> E[Done]
  D --> E[Done]`;

export default function App() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="h-screen w-screen bg-paper text-ink">
      <div className="grid h-full grid-cols-1 md:grid-cols-2">
        <section className="flex h-full flex-col border-b border-ink/10 md:border-b-0 md:border-r">
          <header className="flex items-center justify-between px-6 py-4 text-sm font-semibold uppercase tracking-wider text-ink/70">
            <span>Editor</span>
            <button
              className="rounded-md border border-ink/20 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-ink/70 hover:border-ink/40"
              onClick={() => setSettingsOpen(true)}
            >
              Settings
            </button>
          </header>
          <div className="px-6 pb-4">
            <ChatInterface onDiagramGenerated={setCode} />
          </div>
          <textarea
            className="h-full w-full flex-1 resize-none bg-paper px-6 pb-6 text-sm leading-relaxed outline-none"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            spellCheck={false}
          />
        </section>
        <section className="flex h-full flex-col">
          <header className="px-6 py-4 text-sm font-semibold uppercase tracking-wider text-ink/70">
            Preview
          </header>
          <div className="h-full flex-1 overflow-auto px-6 pb-6">
            <DiagramPreview code={code} />
          </div>
        </section>
      </div>
      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
