"use client";

import type { ChangeEvent, FormEvent } from "react";
import { Send } from "lucide-react";

type ChatInputProps = {
  input: string;
  isSending: boolean;
  canBuild: boolean;
  onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onBuild: () => void;
};

export default function ChatInput({
  input,
  isSending,
  canBuild,
  onChange,
  onSubmit,
  onBuild
}: ChatInputProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="sticky bottom-0 z-10 flex flex-none items-end gap-2 p-4 border-t border-white/10 bg-slate-950"
    >
      <textarea
        className="flex-1 resize-none rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none"
        rows={3}
        placeholder="Describe the diagram you want..."
        value={input}
        onChange={onChange}
      />
      <div className="flex flex-col gap-2">
        <button
          className="flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-900 disabled:opacity-50"
          type="submit"
          disabled={isSending}
        >
          <Send className="h-4 w-4" />
          {isSending ? "Sending" : "Send"}
        </button>
        <button
          className="rounded-md border border-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 hover:border-white/30 disabled:opacity-50"
          type="button"
          onClick={onBuild}
          disabled={isSending || !canBuild}
        >
          Build
        </button>
      </div>
    </form>
  );
}
