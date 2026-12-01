import "./styles/main.scss";
import { createApparatus } from "./scene/apparatus";
import { createSceneSetup } from "./scene/setup";
import { createSimulationEngine } from "./simulation/engine";
import { createUIController } from "./ui/controls";

const prefersReducedMotion =
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const ui = createUIController();
const sceneSetup = createSceneSetup(ui.viewportEl, ui.canvas, prefersReducedMotion);
const apparatus = createApparatus(sceneSetup.scene, ui.labelsLayer);
const engine = createSimulationEngine(sceneSetup, apparatus, ui, prefersReducedMotion);

ui.bindEvents({
  onPlayToggle: () => engine.togglePlay(),
  onReset: () => engine.reset(),
  onLoopToggle: () => engine.toggleLoop(),
  onStepSelect: (idx) => engine.selectStep(idx),
});

engine.start();
