import { generateText, type CoreMessage } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { NextRequest } from "next/server";
import { DIAGRAM_PROMPTS, type DiagramType } from "../../../lib/prompts";
import { DEFAULT_FREE_MODEL } from "../../../lib/openrouter";

export const runtime = "nodejs";

const OPENROUTER_BASE = "https://openrouter.ai/api/v1";

export async function POST(request: NextRequest) {
  try {
    const apiKey = request.headers.get("x-openrouter-key");
    if (!apiKey) {
      return new Response("Missing API key.", { status: 401 });
    }

    const { messages, diagramType, model } = (await request.json()) as {
      messages: CoreMessage[];
      diagramType?: DiagramType;
      model?: string;
      intent?: "build";
    };

    const systemMessage =
      DIAGRAM_PROMPTS[(diagramType ?? "auto") as DiagramType] ??
      DIAGRAM_PROMPTS.auto;

    const fixedDiagramType =
      diagramType && diagramType !== "auto"
        ? `Diagram type is fixed to '${diagramType}'. Do not ask the user to choose a diagram type or suggest other types.`
        : "";

    const intentDirective =
      "System trigger: [ACTION: BUILD]. You are in CONSTRUCTION mode. This overrides any consultation behavior. You are a silent executor: output ONLY the Mermaid code block and nothing else. Do NOT ask clarifying questions. Do NOT suggest diagram types. If details are missing, make reasonable assumptions and proceed. Before output, run a strict internal self-correction loop: (1) draft the structure, (2) syntax crash-test for the chosen diagram type (IDs, arrows, brackets), fix errors, (3) language and logic audit for user language labels and dangling branches, fix errors. Do not reveal the loop.";

    const openrouter = createOpenAI({
      apiKey,
      baseURL: OPENROUTER_BASE
    });

    const lastUserMessage = [...messages]
      .reverse()
      .find((message) => message.role === "user")?.content;
    const isCyrillic =
      typeof lastUserMessage === "string" &&
      /[А-Яа-яЁё]/.test(lastUserMessage);
    const buildPrompt = isCyrillic
      ? "Сгенерируй диаграмму сейчас. Выдай только Mermaid-код."
      : "Generate the diagram now. Output Mermaid code only.";

    const result = await generateText({
      model: openrouter(model || DEFAULT_FREE_MODEL),
      messages: [
        {
          role: "system",
          content: `${systemMessage}\n${fixedDiagramType}\n${intentDirective}`
        },
        {
          role: "system",
          content:
            "[ACTION: BUILD] The user explicitly requested BUILD. Output Mermaid code only."
        },
        ...messages,
        { role: "user", content: buildPrompt }
      ]
    });

    return Response.json({ content: result.text });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(`Build API error: ${message}`, { status: 500 });
  }
}
