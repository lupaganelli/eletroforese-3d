import { STAGES } from "../config/experiment";

const PLAY_ICON_SVG =
  '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><polygon points="4,2 14,8 4,14" fill="currentColor"/></svg>';
const PAUSE_ICON_SVG =
  '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" fill="currentColor"/><rect x="9.5" y="2.5" width="3" height="11" fill="currentColor"/></svg>';

const RING_CIRCUMFERENCE = 2 * Math.PI * 13; // r = 13 no SVG viewBox 32x32

export interface ControlHandlers {
  onPlayToggle: () => void;
  onReset: () => void;
  onLoopToggle: () => void;
  onStepSelect: (stepIndex: number) => void;
}

export interface UIController {
  viewportEl: HTMLElement;
  canvas: HTMLCanvasElement;
  labelsLayer: HTMLElement;
  setPlayButtonLabel: (text: string, playing: boolean) => void;
  setLoopButtonState: (active: boolean) => void;
  updateStageAndPipeline: (simTime: number, stageIdx: number) => void;
  bindEvents: (handlers: ControlHandlers) => void;
}

function getRequiredElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Elemento obrigatório não encontrado no DOM: #${id}`);
  }
  return el as T;
}

export function createUIController(): UIController {
  const viewportEl = getRequiredElement<HTMLElement>("viewport");
  const canvas = getRequiredElement<HTMLCanvasElement>("scene-canvas");
  const labelsLayer = getRequiredElement<HTMLElement>("labels-layer");

  const btnPlay = getRequiredElement<HTMLButtonElement>("btn-play");
  const btnReset = getRequiredElement<HTMLButtonElement>("btn-reset");
  const btnLoop = getRequiredElement<HTMLButtonElement>("btn-loop");

  const stageTag = getRequiredElement<HTMLElement>("stage-tag");
  const stageTitle = getRequiredElement<HTMLElement>("stage-title");
  const stageDesc = getRequiredElement<HTMLElement>("stage-desc");
  const progressPct = getRequiredElement<HTMLElement>("progress-pct");
  const progressFill = getRequiredElement<HTMLElement>("progress-fill");
  const progressBar = getRequiredElement<HTMLElement>("progress-bar");

  const stepButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".pipe-node"));
  const pipeConnectors = Array.from(document.querySelectorAll<HTMLElement>(".pipe-connector"));

  function setPlayButtonLabel(text: string, playing: boolean): void {
    btnPlay.innerHTML = `${playing ? PAUSE_ICON_SVG : PLAY_ICON_SVG}<span>${text}</span>`;
  }

  function setLoopButtonState(active: boolean): void {
    btnLoop.classList.toggle("active", active);
    btnLoop.setAttribute("aria-pressed", String(active));
  }

  function updateStageAndPipeline(simTime: number, stageIdx: number): void {
    const st = STAGES[stageIdx];
    const pct = Math.round(simTime * 100);

    stageTag.textContent = st.tag;
    stageTitle.textContent = st.title;
    stageDesc.textContent = st.desc;
    progressPct.textContent = `${pct}%`;
    progressFill.style.width = `${(simTime * 100).toFixed(1)}%`;
    progressBar.setAttribute("aria-valuenow", String(pct));

    const completedAll = simTime >= 0.999;

    stepButtons.forEach((btn, i) => {
      const stage = STAGES[i];
      const stageFrac = Math.max(
        0,
        Math.min(1, (simTime - stage.tStart) / (stage.tEnd - stage.tStart)),
      );
      const isDone = completedAll || i < stageIdx;
      const isCur = !completedAll && i === stageIdx;

      btn.classList.toggle("active", isCur);
      btn.classList.toggle("done", isDone);
      if (isCur) {
        btn.setAttribute("aria-current", "step");
      } else {
        btn.removeAttribute("aria-current");
      }

      const ringFg = btn.querySelector<SVGCircleElement>(".pipe-ring-fg");
      if (ringFg) {
        const pctNode = isDone ? 1 : isCur ? stageFrac : 0;
        ringFg.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - pctNode)).toFixed(2);
      }

      if (i < pipeConnectors.length) {
        const conn = pipeConnectors[i];
        const fill = conn.querySelector<HTMLElement>(".pipe-connector-fill");
        const connDone = i < stageIdx || completedAll;
        conn.classList.toggle("done", connDone);
        if (fill) {
          const pctConn = connDone ? 100 : isCur ? stageFrac * 100 : 0;
          fill.style.width = `${pctConn.toFixed(1)}%`;
        }
      }
    });
  }

  function bindEvents(handlers: ControlHandlers): void {
    btnPlay.addEventListener("click", () => handlers.onPlayToggle());
    btnReset.addEventListener("click", () => handlers.onReset());
    btnLoop.addEventListener("click", () => handlers.onLoopToggle());

    stepButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number.parseInt(btn.dataset.step ?? "0", 10);
        handlers.onStepSelect(idx);
      });
    });

    // Atalhos de teclado úteis para projetor / apresentador sem mouse
    window.addEventListener("keydown", (ev) => {
      const target = ev.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (ev.code === "Space") {
        ev.preventDefault();
        btnPlay.click();
      } else if (ev.key === "r" || ev.key === "R") {
        btnReset.click();
      } else if (ev.key === "l" || ev.key === "L") {
        btnLoop.click();
      } else if (["1", "2", "3", "4"].includes(ev.key)) {
        const btn = stepButtons[Number.parseInt(ev.key, 10) - 1];
        btn?.click();
      }
    });
  }

  return {
    viewportEl,
    canvas,
    labelsLayer,
    setPlayButtonLabel,
    setLoopButtonState,
    updateStageAndPipeline,
    bindEvents,
  };
}
