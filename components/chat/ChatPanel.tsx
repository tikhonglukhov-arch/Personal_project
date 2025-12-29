"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "ai/react";
import { useStore } from "../../store/useStore";
import type { ChatMessage } from "../../types/chat";
import { extractMermaidBlock } from "../../lib/chat";
import ChatHeader from "./ChatHeader";
import ChatList from "./ChatList";
import ChatInput from "./ChatInput";

const stripMermaidBlock = (text: string) =>
  text.replace(/```mermaid[\s\S]*?```/gi, "").trim();

export default function ChatPanel() {
  const setCode = useStore((state) => state.setCode);
  const apiKey = useStore((state) => state.apiKey);
  const model = useStore((state) => state.model);
  const diagramType = useStore((state) => state.diagramType);
  const setDiagramType = useStore((state) => state.setDiagramType);

  const listRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const lastIntentRef = useRef<"clarify" | "build">("clarify");
  const [isBuilding, setIsBuilding] = useState(false);

  const { messages, input, handleInputChange, handleSubmit, isLoading, error } =
    useChat({
      api: "/api/chat",
      headers: apiKey ? { "X-OpenRouter-Key": apiKey } : undefined,
      body: { diagramType, model, intent: "clarify" },
      onFinish: (message) => {
        // Извлекаем Mermaid-код только если был явный запрос на построение.
        const mermaid = extractMermaidBlock(message.content);
        if (!mermaid || lastIntentRef.current !== "build") return;
        setCode(mermaid);
      }
    });

  const renderedMessages = useMemo<ChatMessage[]>(() => {
    return messages.map((message) => {
      const content = message.content as string;
      if (message.role !== "assistant") {
        return { id: message.id, role: "user", content };
      }

      const stripped = stripMermaidBlock(content);
      const mermaid = extractMermaidBlock(content);
      return {
        id: message.id,
        role: "assistant",
        content: stripped || mermaid || ""
      };
    });
  }, [messages]);

  useEffect(() => {
    if (!bottomRef.current) return;
    bottomRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [renderedMessages.length]);

  const handleClarify = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!apiKey.trim()) return;
    lastIntentRef.current = "clarify";
    handleSubmit(event, { body: { diagramType, model, intent: "clarify" } });
  };

  const hasAssistantReply = useMemo(
    () => messages.some((message) => message.role === "assistant"),
    [messages]
  );

  const handleBuild = async () => {
    if (!apiKey.trim() || !hasAssistantReply || isBuilding) return;
    setIsBuilding(true);
    try {
      const response = await fetch("/api/build", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-OpenRouter-Key": apiKey
        },
        body: JSON.stringify({
          messages: messages
            .filter(
              (message) =>
                message.role === "user" || message.role === "assistant"
            )
            .map((message) => ({
              role: message.role,
              content: message.content
            })),
          diagramType,
          model,
          intent: "build"
        })
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Build request failed.");
      }

      const data = (await response.json()) as { content?: string };
      const mermaid = extractMermaidBlock(data.content ?? "");
      if (mermaid) {
        setCode(mermaid);
      }
    } finally {
      setIsBuilding(false);
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <ChatHeader
        diagramType={diagramType}
        onDiagramTypeChange={setDiagramType}
        needsApiKey={!apiKey.trim()}
      />
      <ChatList
        messages={renderedMessages}
        error={error?.message ?? null}
        bottomRef={bottomRef}
        listRef={listRef}
      />
      <ChatInput
        input={input}
        isSending={isLoading || isBuilding}
        canBuild={hasAssistantReply && !!apiKey.trim()}
        onChange={handleInputChange}
        onSubmit={handleClarify}
        onBuild={handleBuild}
      />
    </div>
  );
}
