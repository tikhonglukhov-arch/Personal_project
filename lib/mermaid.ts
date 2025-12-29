import mermaid from "mermaid";

let mermaidReady = false;

export function initMermaid() {
  if (mermaidReady) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: "dark",
    securityLevel: "loose"
  });
  mermaidReady = true;
}

export async function renderMermaid(code: string, container: HTMLElement) {
  await mermaid.parse(code);
  const id = `diagram-${Date.now()}`;
  const { svg, bindFunctions } = await mermaid.render(id, code);
  container.innerHTML = svg;
  const svgElement = container.querySelector("svg");
  if (svgElement) {
    svgElement.setAttribute("width", "100%");
    svgElement.setAttribute("height", "100%");
    svgElement.setAttribute("preserveAspectRatio", "none");
    svgElement.setAttribute("style", "width:100%;height:100%;display:block;");
  }
  bindFunctions?.(container);
}
