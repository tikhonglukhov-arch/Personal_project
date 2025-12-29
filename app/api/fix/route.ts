import { generateText } from "ai";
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

    const { code, diagramType, model } = (await request.json()) as {
      code: string;
      diagramType?: DiagramType;
      model?: string;
    };

    const systemMessage =
      DIAGRAM_PROMPTS[(diagramType ?? "auto") as DiagramType] ??
      DIAGRAM_PROMPTS.auto;

    // Просим модель строго исправить схему под выбранный тип.
    const userMessage = `Fix this Mermaid diagram to match type ${
      diagramType ?? "auto"
    }. Preserve all labels as-is. Return ONLY a \`\`\`mermaid ... \`\`\` block.\n\n${code}`;

    const openrouter = createOpenAI({
      apiKey,
      baseURL: OPENROUTER_BASE
    });

    const result = await generateText({
      model: openrouter(model || DEFAULT_FREE_MODEL),
      messages: [
        { role: "system", content: systemMessage },
        { role: "user", content: userMessage }
      ]
    });

    return Response.json({ text: result.text });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(`Fix API error: ${message}`, { status: 500 });
  }
}
