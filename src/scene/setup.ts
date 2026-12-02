import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { type CameraPresetKey, DAY_BG_COLOR, UV_BG_COLOR } from "../config/experiment";

export interface CameraPreset {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface SceneSetup {
  scene: THREE.Scene;
  dayBg: THREE.Color;
  uvBg: THREE.Color;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  hemiLight: THREE.HemisphereLight;
  dirLight: THREE.DirectionalLight;
  uvUnderLight: THREE.PointLight;
  camPresets: Record<CameraPresetKey, CameraPreset>;
  getViewportSize: () => ViewportSize;
}

export function createSceneSetup(
  viewportEl: HTMLElement,
  canvas: HTMLCanvasElement,
  prefersReducedMotion: boolean,
): SceneSetup {
  const scene = new THREE.Scene();
  const dayBg = new THREE.Color(DAY_BG_COLOR);
  const uvBg = new THREE.Color(UV_BG_COLOR);
  scene.background = dayBg.clone();

  function getViewportSize(): ViewportSize {
    return {
      width: Math.max(1, viewportEl.clientWidth),
      height: Math.max(1, viewportEl.clientHeight),
    };
  }

  function computeFov(width: number, height: number): number {
    const aspect = width / height;
    // Em telas mais estreitas/retrato (celular), amplia o FOV para enquadrar toda a cuba e rótulos
    return aspect < 1.45 ? Math.min(74, Math.round(46 * (1.45 / aspect) ** 0.7)) : 44;
  }

  const initSize = getViewportSize();
  const camera = new THREE.PerspectiveCamera(
    computeFov(initSize.width, initSize.height),
    initSize.width / initSize.height,
    0.1,
    100,
  );
  camera.position.set(0.1, 5.8, 8.6);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(initSize.width, initSize.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !prefersReducedMotion;
  controls.dampingFactor = 0.07;
  controls.target.set(0, 0.25, -0.2);
  controls.minDistance = 2.6;
  controls.maxDistance = 18;
  controls.maxPolarAngle = Math.PI * 0.48;

  const camPresets: Record<CameraPresetKey, CameraPreset> = {
    overview: { pos: new THREE.Vector3(0.1, 5.8, 8.6), target: new THREE.Vector3(0, 0.25, -0.2) },
    wells: { pos: new THREE.Vector3(-4.4, 3.3, 4.9), target: new THREE.Vector3(-2.25, 0.65, 0) },
    pores: { pos: new THREE.Vector3(0.2, 2.25, 4.9), target: new THREE.Vector3(0.25, 0.35, 0.15) },
    top: { pos: new THREE.Vector3(0.05, 8.8, 0.01), target: new THREE.Vector3(0.05, 0.25, 0) },
  };

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xb8c7d9, 0.95);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.95);
  dirLight.position.set(5, 10, 6);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 25;
  dirLight.shadow.camera.left = -7;
  dirLight.shadow.camera.right = 7;
  dirLight.shadow.camera.top = 7;
  dirLight.shadow.camera.bottom = -7;
  scene.add(dirLight);

  const uvUnderLight = new THREE.PointLight(0x28f0ff, 0, 12);
  uvUnderLight.position.set(0.1, -0.4, 0);
  scene.add(uvUnderLight);

  function resizeViewport(): void {
    const { width, height } = getViewportSize();
    camera.fov = computeFov(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(resizeViewport).observe(viewportEl);
  }
  window.addEventListener("resize", resizeViewport);

  return {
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
  };
}
