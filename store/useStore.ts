import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DiagramType } from "../lib/prompts";
import { DEFAULT_FREE_MODEL } from "../lib/openrouter";

// Стор для глобального состояния приложения.
// Храним только необходимые поля и действия.

type DiagramStore = {
  code: string;
  renderedCode: string;
  diagramType: DiagramType;
  apiKey: string;
  model: string;
  setCode: (code: string) => void;
  setRenderedCode: (code: string) => void;
  setDiagramType: (type: DiagramType) => void;
  setApiKey: (key: string) => void;
  setModel: (model: string) => void;
};

export const useStore = create<DiagramStore>()(
  persist(
    (set) => ({
      code: "graph TD\n  A[Start] --> B[End]",
      renderedCode: "graph TD\n  A[Start] --> B[End]",
      diagramType: "auto",
      apiKey: "",
      model: DEFAULT_FREE_MODEL,
      setCode: (code) => set({ code }),
      setRenderedCode: (code) => set({ renderedCode: code }),
      setDiagramType: (diagramType) => set({ diagramType }),
      setApiKey: (apiKey) => set({ apiKey }),
      setModel: (model) => set({ model })
    }),
    {
      name: "diagramai.settings",
      partialize: (state) => ({
        apiKey: state.apiKey,
        diagramType: state.diagramType,
        model: state.model
      })
    }
  )
);
