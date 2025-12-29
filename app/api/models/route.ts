import { NextResponse } from "next/server";
import { OPENROUTER_MODELS_URL } from "../../../lib/openrouter";

type OpenRouterModel = {
  id: string;
  name?: string;
  pricing?: {
    prompt?: string;
    completion?: string;
    request?: string;
  };
};

const isFree = (model: OpenRouterModel) => {
  const prompt = Number(model.pricing?.prompt ?? "NaN");
  const completion = Number(model.pricing?.completion ?? "NaN");
  const request = Number(model.pricing?.request ?? "NaN");

  if (!Number.isFinite(prompt) || !Number.isFinite(completion)) {
    return false;
  }

  return prompt === 0 && completion === 0 && (Number.isFinite(request) ? request === 0 : true);
};

export async function GET() {
  try {
    const response = await fetch(OPENROUTER_MODELS_URL, { cache: "no-store" });
    if (!response.ok) {
      return new Response("Failed to load models.", { status: 502 });
    }

    const data = (await response.json()) as { data?: OpenRouterModel[] };
    const models =
      data.data
        ?.filter((model) => model && typeof model.id === "string")
        .filter(isFree)
        .map((model) => ({
          id: model.id,
          name: model.name ?? model.id
        }))
        .sort((a, b) => a.name.localeCompare(b.name, "en")) ?? [];

    return NextResponse.json({ models });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(`Models API error: ${message}`, { status: 500 });
  }
}
