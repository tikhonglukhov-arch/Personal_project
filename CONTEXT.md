# DiagramAI Project Context

## Project Identity
- Name: DiagramAI (web app)
- Purpose: Generate Mermaid.js diagrams from natural language.
- Mode: "Consultant Mode" (asks clarifying questions before drawing when input is vague).
- Key rule: AI must answer in the user's language; Mermaid keywords stay English, labels match user language.

## Stack
- Framework: Next.js 14 (App Router)
- Styling: Tailwind CSS + Lucide React icons
- State: Zustand (store/useStore.ts)
- Editor: @monaco-editor/react
- Diagram rendering: mermaid + react-zoom-pan-pinch
- AI: Vercel AI SDK (ai + @ai-sdk/openai) with OpenRouter baseURL

## Security Model (BYOK)
- User provides OpenRouter key.
- Key stored client-side in Zustand (persist).
- Key sent in header: X-OpenRouter-Key
- No server-side storage of keys.

## Behavior Requirements
- Ask clarifying questions if request is vague.
- Generate Mermaid only when explicitly asked or enough detail collected.
- Always wrap Mermaid in ```mermaid ... ``` block.
- If response has no Mermaid block, do not overwrite editor code.

## Key Files
- API route: app/api/chat/route.ts
  - Uses streamText + createOpenAI with OpenRouter baseURL
  - Injects system prompt from lib/prompts.ts
  - Supports intent: clarify vs build
- Fix route: app/api/fix/route.ts
  - Uses generateText to normalize Mermaid by selected type
- Prompts: lib/prompts.ts
  - BASE_INSTRUCTION (language mirroring + silence protocol)
  - DIAGRAM_PROMPTS by type
- Chat UI: components/chat/ChatPanel.tsx
  - useChat; Send => clarify; Build => diagram
  - Mermaid applied only when intent=build
  - Mermaid block stripped from chat display
- Input UI: components/chat/ChatInput.tsx
  - Send + Build buttons stacked
- Editor: components/editor/CodeEditor.tsx
  - Build button in center column applies renderedCode
- Preview: components/preview/PreviewPanel.tsx
  - Full-column zoom/pan, centerOnInit, toolbar
- Store: store/useStore.ts
  - code, renderedCode, diagramType, apiKey, model

## UI Layout (3 Columns)
- Left (25%): Chat panel with scrollable messages, fixed input.
- Center (35%): Monaco editor with "Build" button; preview uses renderedCode.
- Right (40%): Diagram canvas; pan/zoom with % indicator + +/- + fullscreen; settings button in toolbar.

## Commands
- Web dev: npm run web:dev (Next.js)
- Tauri dev: npm run tauri dev (legacy desktop stage)

## Notes
- Keep files <200 lines when possible.
- Lockfile size is acceptable exception.
- Use ASCII only.
- For diagram generation: Send = clarify only, Build = Mermaid only.
