"use client";

import type { RefObject } from "react";
import type { ChatMessage } from "../../types/chat";

const SYSTEM_NOTICE =
  "System: Mermaid-only responses. You can also edit the code panel.";

type ChatListProps = {
  messages: ChatMessage[];
  error: string | null;
  bottomRef: RefObject<HTMLDivElement>;
  listRef: RefObject<HTMLDivElement>;
};

export default function ChatList({
  messages,
  error,
  bottomRef,
  listRef
}: ChatListProps) {
  return (
    <div
      ref={listRef}
      className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3"
    >
      <div className="rounded-md border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/50">
        {SYSTEM_NOTICE}
      </div>
      {messages.map((message) => (
        <div
          key={message.id}
          className={`rounded-lg px-3 py-2 text-sm ${
            message.role === "user"
              ? "ml-auto bg-white text-slate-900"
              : "bg-slate-800 text-white"
          }`}
        >
          {message.content}
        </div>
      ))}
      {error ? (
        <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
          {error}
        </div>
      ) : null}
      <div ref={bottomRef} />
    </div>
  );
}
