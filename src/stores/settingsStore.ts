import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Provider = "ollama" | "openai" | "anthropic" | "custom";
export type DiagramType = "auto" | "flowchart" | "sequence" | "class" | "state";

type SettingsState = {
  provider: Provider;
  model: string;
  baseUrl: string;
  diagramType: DiagramType;
  setProvider: (provider: Provider) => void;
  setModel: (model: string) => void;
  setBaseUrl: (baseUrl: string) => void;
  setDiagramType: (diagramType: DiagramType) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      provider: "ollama",
      model: "llama3",
      baseUrl: "",
      diagramType: "auto",
      setProvider: (provider) => set({ provider }),
      setModel: (model) => set({ model }),
      setBaseUrl: (baseUrl) => set({ baseUrl }),
      setDiagramType: (diagramType) => set({ diagramType })
    }),
    {
      name: "neurograph.settings",
      partialize: (state) => ({
        provider: state.provider,
        model: state.model,
        baseUrl: state.baseUrl,
        diagramType: state.diagramType
      })
    }
  )
);
