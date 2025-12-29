import { streamText, type CoreMessage } from "ai";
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

    const { messages, diagramType, model, intent } = (await request.json()) as {
      messages: CoreMessage[];
      diagramType?: DiagramType;
      model?: string;
      intent?: "clarify" | "build";
    };

    const systemMessage =
      DIAGRAM_PROMPTS[(diagramType ?? "auto") as DiagramType] ??
      DIAGRAM_PROMPTS.auto;

    const fixedDiagramType =
      diagramType && diagramType !== "auto"
        ? `Diagram type is fixed to '${diagramType}'. Do not ask the user to choose a diagram type or suggest other types.`
        : "";

    const intentDirective =
      intent === "build"
        ? "You must output ONLY the Mermaid code block and nothing else. Do NOT ask clarifying questions. Do NOT suggest diagram types."
        : "You are in CONSULTATION mode. Do NOT output any Mermaid code, even if the user asks to draw. If the user asks to draw/build/generate, refuse and redirect them to the Build button. Always ask at least one clarifying question, identify an edge case or ambiguity, and offer a concrete next step. Output text only, in the user's language. No Markdown formatting. Do NOT use bold or emphasis markers like ** or *. No arrows or bracket-like symbols. Describe connections with verbs and sentences as plain natural language.";

    // Инициализируем OpenRouter как OpenAI-совместимый провайдер.
    const openrouter = createOpenAI({
      apiKey,
      baseURL: OPENROUTER_BASE
    });

    const result = await streamText({
      model: openrouter(model || DEFAULT_FREE_MODEL),
      messages: [
        {
          role: "system",
          content: `${systemMessage}\n${fixedDiagramType}\n${intentDirective}`
        },
        ...messages
      ]
    });

    return result.toDataStreamResponse();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(`Chat API error: ${message}`, { status: 500 });
  }
}
