import { afterEach, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import axe from "axe-core";
import { JSDOM } from "jsdom";
import { STAGES } from "../src/config/experiment";
import { createUIController } from "../src/ui/controls";

const htmlPath = resolve(import.meta.dir, "../index.html");
const rawHtml = readFileSync(htmlPath, "utf-8");

function mountDOM(): JSDOM {
  // Remove script de módulo do Vite para não tentar executar no jsdom
  const cleanHtml = rawHtml.replace(/<script\s+type="module"[^>]*><\/script>/g, "");
  const dom = new JSDOM(cleanHtml, { url: "http://localhost:4173/" });
  globalThis.window = dom.window as unknown as Window & typeof globalThis;
  globalThis.document = dom.window.document;
  return dom;
}

describe("Acessibilidade WCAG 2.1 A/AA e estrutura do DOM", () => {
  let activeDom: JSDOM | null = null;

  afterEach(() => {
    activeDom?.window.close();
    activeDom = null;
  });

  test("index.html passa na auditoria WCAG 2.1 A/AA (axe-core) sem violações", async () => {
    activeDom = mountDOM();
    const results = await axe.run(activeDom.window.document.documentElement, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
      },
      rules: {
        // jsdom não calcula layout/cores computadas reais para color-contrast
        "color-contrast": { enabled: false },
      },
    });

    if (results.violations.length > 0) {
      const summary = results.violations
        .map((v) => `[${v.impact ?? "unknown"}] ${v.id}: ${v.help} (${v.nodes.length} nó(s))`)
        .join("\n");
      throw new Error(`Violações WCAG encontradas:\n${summary}`);
    }

    expect(results.violations).toHaveLength(0);
  });

  test("contrato DOM ↔ createUIController: elementos obrigatórios, ARIA e atalhos funcionam", () => {
    activeDom = mountDOM();
    const ui = createUIController();

    expect(ui.viewportEl.id).toBe("viewport");
    expect(ui.canvas.id).toBe("scene-canvas");
    expect(ui.labelsLayer.id).toBe("labels-layer");

    // Verifica atualização de etapa e atributos ARIA
    ui.updateStageAndPipeline(0.5, 2);
    expect(document.getElementById("stage-tag")?.textContent).toBe(STAGES[2].tag);
    expect(document.getElementById("progress-pct")?.textContent).toBe("50%");
    expect(document.getElementById("progress-bar")?.getAttribute("aria-valuenow")).toBe("50");

    const stepNodes = Array.from(document.querySelectorAll<HTMLButtonElement>(".pipe-node"));
    expect(stepNodes).toHaveLength(4);
    expect(stepNodes[0].classList.contains("done")).toBe(true);
    expect(stepNodes[1].classList.contains("done")).toBe(true);
    expect(stepNodes[2].classList.contains("active")).toBe(true);
    expect(stepNodes[2].getAttribute("aria-current")).toBe("step");
    expect(stepNodes[3].getAttribute("aria-current")).toBeNull();

    // Verifica estado de botão Loop (aria-pressed)
    ui.setLoopButtonState(true);
    expect(document.getElementById("btn-loop")?.getAttribute("aria-pressed")).toBe("true");
    ui.setLoopButtonState(false);
    expect(document.getElementById("btn-loop")?.getAttribute("aria-pressed")).toBe("false");

    // Verifica binding de cliques e atalhos de teclado
    const calls: string[] = [];
    ui.bindEvents({
      onPlayToggle: () => calls.push("play"),
      onReset: () => calls.push("reset"),
      onLoopToggle: () => calls.push("loop"),
      onStepSelect: (idx) => calls.push(`step:${idx}`),
    });

    window.dispatchEvent(new activeDom.window.KeyboardEvent("keydown", { code: "Space" }));
    window.dispatchEvent(new activeDom.window.KeyboardEvent("keydown", { key: "r" }));
    window.dispatchEvent(new activeDom.window.KeyboardEvent("keydown", { key: "l" }));
    window.dispatchEvent(new activeDom.window.KeyboardEvent("keydown", { key: "4" }));

    expect(calls).toEqual(["play", "reset", "loop", "step:3"]);
  });
});
