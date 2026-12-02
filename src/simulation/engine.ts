import * as THREE from "three";
import {
  type CameraPresetKey,
  getStageIndex,
  LANES,
  SIZE_INFO,
  STAGE_CAM_KEYS,
  STAGES,
  TOTAL_DURATION_SEC,
  WELL_X,
} from "../config/experiment";
import type { Apparatus } from "../scene/apparatus";
import type { SceneSetup } from "../scene/setup";
import type { UIController } from "../ui/controls";

interface CameraAnimation {
  startPos: THREE.Vector3;
  startTarget: THREE.Vector3;
  endPos: THREE.Vector3;
  endTarget: THREE.Vector3;
  progress: number;
}

export interface SimulationEngine {
  start: () => void;
  togglePlay: () => void;
  reset: () => void;
  toggleLoop: () => void;
  selectStep: (idx: number) => void;
}

export function createSimulationEngine(
  setup: SceneSetup,
  apparatus: Apparatus,
  ui: UIController,
  prefersReducedMotion: boolean,
): SimulationEngine {
  const {
    scene,
    dayBg,
    uvBg,
    camera,
    renderer,
    controls,
    hemiLight,
    dirLight,
    uvUnderLight,
    camPresets,
    getViewportSize,
  } = setup;

  let simTime = 0;
  let isPlaying = false;
  const speed = 1.0;
  let uvManual = false;
  const showLabels = true;
  let loopMode = false;
  let activeStageIdx = 0;
  let elapsedTotal = 0;
  let guidedCamera = true;
  let camAnim: CameraAnimation | null = null;

  function setUVVisuals(isUV: boolean): void {
    document.body.classList.toggle("uv-active", isUV);

    if (scene.background instanceof THREE.Color) {
      scene.background.copy(isUV ? uvBg : dayBg);
    }
    hemiLight.intensity = isUV ? 0.22 : 0.95;
    dirLight.intensity = isUV ? 0.15 : 0.95;
    uvUnderLight.intensity = isUV ? 2.4 : 0;

    apparatus.trayMat.emissive.setHex(isUV ? 0x0e7490 : 0x000000);
    apparatus.trayMat.emissiveIntensity = isUV ? 0.95 : 0;
    apparatus.gelMat.color.setHex(isUV ? 0x164e63 : 0xb7ece6);
    apparatus.gelMat.opacity = isUV ? 0.46 : 0.52;
    apparatus.gelOutlineMat.color.setHex(isUV ? 0x38bdf8 : 0x0f766e);
    apparatus.gelOutlineMat.opacity = isUV ? 0.9 : 0.6;
    apparatus.poreMat.color.setHex(isUV ? 0x38bdf8 : 0x47a8a0);
    apparatus.poreMat.opacity = isUV ? 0.42 : 0.36;
    apparatus.benchMat.color.setHex(isUV ? 0x0f172a : 0xdce4ee);

    apparatus.bandItems.forEach((b) => {
      b.mat.color.setHex(isUV ? b.uvColor : b.baseColor);
      b.mat.emissive.setHex(isUV ? b.uvColor : b.baseColor);
      b.mat.emissiveIntensity = isUV ? 1.1 : 0.15;
    });
    apparatus.dnaFragments.forEach((f) => {
      f.mat.color.setHex(isUV ? f.uvColor : f.baseColor);
      f.mat.emissive.setHex(isUV ? f.uvColor : f.baseColor);
      f.mat.emissiveIntensity = isUV ? 1.05 : 0.25;
    });
  }

  function moveCameraToPreset(key: CameraPresetKey): void {
    const preset = camPresets[key];
    if (!preset) return;
    if (prefersReducedMotion) {
      camera.position.copy(preset.pos);
      controls.target.copy(preset.target);
      camAnim = null;
    } else {
      camAnim = {
        startPos: camera.position.clone(),
        startTarget: controls.target.clone(),
        endPos: preset.pos.clone(),
        endTarget: preset.target.clone(),
        progress: 0,
      };
    }
  }

  function setGuidedCamera(enabled: boolean, syncNow: boolean): void {
    guidedCamera = enabled;
    if (guidedCamera && syncNow) {
      moveCameraToPreset(STAGE_CAM_KEYS[activeStageIdx] ?? "overview");
    }
  }

  // Se o usuário girar/mover com o mouse, troca automaticamente para Câmera Livre
  controls.addEventListener("start", () => {
    camAnim = null;
    if (guidedCamera) {
      setGuidedCamera(false, false);
    }
  });

  function applySimulationAt(t: number, elapsedClock: number): void {
    simTime = Math.max(0, Math.min(1, t));

    const prevStage = activeStageIdx;
    const idx = getStageIndex(simTime);
    activeStageIdx = idx;
    if (guidedCamera && idx !== prevStage) {
      moveCameraToPreset(STAGE_CAM_KEYS[idx]);
    }

    ui.updateStageAndPipeline(simTime, idx);

    // Etapa 1: Pipetagem
    const pipEnd = STAGES[0].tEnd;
    if (simTime < pipEnd) {
      const local = simTime / pipEnd;
      const perLane = local * LANES.length;
      const laneIdx = Math.min(LANES.length - 1, Math.floor(perLane));
      const sub = perLane - laneIdx;

      apparatus.pipetteGroup.visible = true;
      const targetZ = LANES[laneIdx].z;
      const yPos =
        sub < 0.35
          ? 1.3 - (sub / 0.35) * 0.75
          : sub < 0.75
            ? 0.55
            : 0.55 + ((sub - 0.75) / 0.25) * 0.75;
      apparatus.pipetteGroup.position.set(WELL_X, yPos, targetZ);
      apparatus.pipDrop.visible = sub >= 0.3 && sub <= 0.75;

      apparatus.wellFills.forEach(({ mesh }, i) => {
        if (i < laneIdx) {
          mesh.visible = true;
          mesh.scale.y = 1;
        } else if (i === laneIdx) {
          const amt = Math.max(0.001, Math.min(1, (sub - 0.32) / 0.42));
          mesh.visible = sub > 0.32;
          mesh.scale.y = amt;
        } else {
          mesh.visible = false;
        }
      });
    } else {
      apparatus.pipetteGroup.visible = false;
      apparatus.wellFills.forEach(({ mesh }) => {
        mesh.visible = true;
        mesh.scale.y = 1;
      });
    }

    // Etapa 2: Fonte elétrica e eletrólise
    const powerOn = simTime >= STAGES[1].tStart && simTime < STAGES[3].tStart;
    apparatus.updatePowerDisplay(powerOn);
    apparatus.fieldArrowsGroup.visible = powerOn;

    apparatus.bubbles.forEach(({ mesh, data }) => {
      mesh.visible = powerOn;
      if (powerOn) {
        const cycle = prefersReducedMotion
          ? data.phase
          : (elapsedClock * data.speed + data.phase) % 1;
        mesh.position.set(data.baseX + Math.sin(cycle * 8) * 0.03, 0.36 + cycle * 0.34, data.z);
      }
    });

    // Etapa 3: Corrida no gel
    const runStart = STAGES[2].tStart;
    const runEnd = STAGES[2].tEnd;
    const runFrac = Math.max(0, Math.min(1, (simTime - runStart) / (runEnd - runStart)));

    apparatus.wellFills.forEach(({ mesh, mat }) => {
      const remain = Math.max(0.15, 1 - runFrac * 0.85);
      mesh.scale.y = remain;
      mat.opacity = 0.25 + 0.65 * remain;
    });

    apparatus.dnaFragments.forEach((frag) => {
      if (simTime < STAGES[1].tStart) {
        frag.mesh.visible = false;
        return;
      }
      frag.mesh.visible = runFrac < 0.995;
      const speedBias = SIZE_INFO[frag.size].speedBias;
      const localP = Math.min(1, runFrac / speedBias);
      const eased = 1 - (1 - localP) ** 1.5;
      const curX = WELL_X + (frag.targetX - WELL_X) * eased;
      const wiggleY =
        !prefersReducedMotion && runFrac > 0 && runFrac < 0.95
          ? Math.sin(elapsedClock * 7 + frag.wigglePhase) * 0.05
          : 0;
      const wiggleZ =
        !prefersReducedMotion && runFrac > 0 && runFrac < 0.95
          ? Math.cos(elapsedClock * 5 + frag.wigglePhase) * 0.03
          : 0;
      frag.mesh.position.set(curX, 0.34 + wiggleY, frag.zBase + wiggleZ);
    });

    apparatus.bandItems.forEach((band) => {
      if (runFrac <= 0.1) {
        band.mesh.visible = false;
        return;
      }
      band.mesh.visible = true;
      const appear = Math.max(0, Math.min(1, (runFrac - 0.15) / 0.65));
      band.mat.opacity = 0.2 + 0.75 * appear;
      band.mesh.scale.set(0.6 + 0.4 * appear, 1, 1);
    });

    // Etapa 4: Luz UV
    const autoUV = simTime >= STAGES[3].tStart;
    setUVVisuals(uvManual || autoUV);
  }

  function updateProjectedLabels(): void {
    const { width, height } = getViewportSize();
    const isUV = document.body.classList.contains("uv-active");

    ui.labelsLayer.style.display = showLabels ? "block" : "none";
    if (!showLabels) return;

    const project = (vec: THREE.Vector3): { x: number; y: number } | null => {
      const v = vec.clone().project(camera);
      if (v.z > 1) return null;
      const x = (v.x * 0.5 + 0.5) * width;
      const y = (-v.y * 0.5 + 0.5) * height;
      // Oculta rótulos que ficariam cortados fora da área visível do canvas
      if (x < 16 || x > width - 16 || y < 10 || y > height - 10) return null;
      return { x, y };
    };

    apparatus.sceneLabels.forEach((item) => {
      const p = project(item.pos);
      if (!p) {
        item.el.style.opacity = "0";
      } else {
        item.el.style.opacity = "1";
        item.el.style.left = `${p.x}px`;
        item.el.style.top = `${p.y}px`;
      }
    });

    apparatus.uvSizeLabels.forEach((item) => {
      const showBandLabels = simTime >= 0.72 || isUV;
      const p = showBandLabels ? project(item.pos) : null;
      if (!p) {
        item.el.style.opacity = "0";
      } else {
        item.el.style.opacity = "1";
        item.el.style.left = `${p.x}px`;
        item.el.style.top = `${p.y}px`;
      }
    });
  }

  function togglePlay(): void {
    if (simTime >= 0.999) {
      simTime = 0;
      applySimulationAt(0, elapsedTotal);
    }
    isPlaying = !isPlaying;
    ui.setPlayButtonLabel(isPlaying ? "Pausar" : "Continuar", isPlaying);
    if (isPlaying && guidedCamera) {
      moveCameraToPreset(STAGE_CAM_KEYS[getStageIndex(simTime)]);
    }
  }

  function reset(): void {
    isPlaying = false;
    uvManual = false;
    ui.setPlayButtonLabel("Iniciar", false);
    applySimulationAt(0, 0);
    if (guidedCamera) {
      moveCameraToPreset("overview");
    }
  }

  function toggleLoop(): void {
    loopMode = !loopMode;
    ui.setLoopButtonState(loopMode);
  }

  function selectStep(idx: number): void {
    const targetT = idx === 3 ? 0.94 : STAGES[idx].tStart + 0.01;
    isPlaying = idx !== 3;
    ui.setPlayButtonLabel(isPlaying ? "Pausar" : "Reproduzir", isPlaying);
    applySimulationAt(targetT, elapsedTotal);
    if (guidedCamera) {
      moveCameraToPreset(STAGE_CAM_KEYS[idx]);
    }
  }

  function start(): void {
    const clock = new THREE.Clock();
    applySimulationAt(0, 0);

    // Renderiza o primeiro frame antes de revelar a interface (evita FOUC e canvas vazio)
    controls.update();
    updateProjectedLabels();
    renderer.render(scene, camera);

    requestAnimationFrame(() => {
      document.body.classList.add("app-ready");
      const loader = document.getElementById("app-loader");
      if (loader) {
        loader.setAttribute("aria-hidden", "true");
      }
    });

    function animate(): void {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsedTotal += dt;

      if (isPlaying) {
        const nextT = simTime + (dt * speed) / TOTAL_DURATION_SEC;
        if (nextT >= 1) {
          if (loopMode) {
            applySimulationAt(0, elapsedTotal);
            if (guidedCamera) {
              moveCameraToPreset(STAGE_CAM_KEYS[0]);
            }
          } else {
            applySimulationAt(1, elapsedTotal);
            isPlaying = false;
            ui.setPlayButtonLabel("Repetir", false);
          }
        } else {
          applySimulationAt(nextT, elapsedTotal);
        }
      } else if (simTime >= STAGES[1].tStart && simTime < STAGES[3].tStart) {
        applySimulationAt(simTime, elapsedTotal);
      }

      if (camAnim) {
        camAnim.progress = Math.min(1, camAnim.progress + dt * 2.8);
        const k = 1 - (1 - camAnim.progress) ** 3;
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, k);
        controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, k);
        if (camAnim.progress >= 1) camAnim = null;
      }

      controls.update();
      updateProjectedLabels();
      renderer.render(scene, camera);
    }

    animate();
  }

  return {
    start,
    togglePlay,
    reset,
    toggleLoop,
    selectStep,
  };
}
