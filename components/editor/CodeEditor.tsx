"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false });

type CodeEditorProps = {
  value: string;
  onChange: (value: string) => void;
};

export default function CodeEditor({ value, onChange }: CodeEditorProps) {
  const editorOptions = useMemo(
    () => ({
      fontSize: 14,
      minimap: { enabled: false },
      wordWrap: "on",
      scrollBeyondLastLine: false
    }),
    []
  );

  return (
    <MonacoEditor
      height="100%"
      language="markdown"
      theme="vs-dark"
      value={value}
      onChange={(nextValue) => onChange(nextValue ?? "")}
      options={editorOptions}
    />
  );
}
