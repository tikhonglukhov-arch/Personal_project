export function extractMermaidBlock(text: string) {
  const match = text.match(/```mermaid\s*([\s\S]*?)```/i);
  return match?.[1]?.trim() ?? null;
}
