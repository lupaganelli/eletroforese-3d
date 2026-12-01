import * as THREE from "three";
import { type FragmentSize, LANES, SIZE_INFO, WELL_X } from "../config/experiment";

export interface BubbleData {
  baseX: number;
  z: number;
  phase: number;
  speed: number;
}

export interface BubbleItem {
  mesh: THREE.Mesh;
  data: BubbleData;
}

export interface DnaFragmentItem {
  mesh: THREE.Mesh;
  laneIdx: number;
  size: FragmentSize;
  targetX: number;
  zBase: number;
  wigglePhase: number;
  mat: THREE.MeshStandardMaterial;
  baseColor: number;
  uvColor: number;
}

export interface BandItem {
  mesh: THREE.Mesh;
  laneIdx: number;
  size: FragmentSize;
  label: string;
  mat: THREE.MeshStandardMaterial;
  baseColor: number;
  uvColor: number;
}

export interface WellFillItem {
  mesh: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
}

export interface ProjectedLabel {
  text: string;
  pos: THREE.Vector3;
  el: HTMLDivElement;
}

export interface Apparatus {
  benchMat: THREE.MeshStandardMaterial;
  trayMat: THREE.MeshStandardMaterial;
  gelMat: THREE.MeshPhysicalMaterial;
  gelOutlineMat: THREE.LineBasicMaterial;
  poreMat: THREE.MeshStandardMaterial;
  wellFills: WellFillItem[];
  fieldArrowsGroup: THREE.Group;
  bubbles: BubbleItem[];
  pipetteGroup: THREE.Group;
  pipDrop: THREE.Mesh;
  dnaFragments: DnaFragmentItem[];
  bandItems: BandItem[];
  sceneLabels: ProjectedLabel[];
  uvSizeLabels: ProjectedLabel[];
  updatePowerDisplay: (isOn: boolean) => void;
}

function createCable(points: THREE.Vector3[], color: number): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, 24, 0.045, 8, false);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
  return new THREE.Mesh(geo, mat);
}

export function createApparatus(scene: THREE.Scene, labelsLayer: HTMLElement): Apparatus {
  // Bancada
  const benchMat = new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.78 });
  const bench = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 16), benchMat);
  bench.position.set(0, -0.45, 0);
  bench.receiveShadow = true;
  scene.add(bench);

  // Cuba de eletroforese
  const tankGroup = new THREE.Group();
  scene.add(tankGroup);

  const acrylicMat = new THREE.MeshPhysicalMaterial({
    color: 0xdcf4ff,
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    metalness: 0.05,
    depthWrite: false,
  });

  const tankBaseMat = new THREE.MeshStandardMaterial({ color: 0xc5d6e6, roughness: 0.4 });
  const tankBase = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.14, 4.8), tankBaseMat);
  tankBase.position.set(0, -0.18, 0);
  tankBase.receiveShadow = true;
  tankGroup.add(tankBase);

  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.35, 0.1), acrylicMat);
  wallBack.position.set(0, 0.52, -2.35);
  const wallFront = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.35, 0.1), acrylicMat);
  wallFront.position.set(0, 0.52, 2.35);
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.35, 4.6), acrylicMat);
  wallLeft.position.set(-3.85, 0.52, 0);
  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.35, 4.6), acrylicMat);
  wallRight.position.set(3.85, 0.52, 0);
  tankGroup.add(wallBack, wallFront, wallLeft, wallRight);

  const tankEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(7.8, 1.35, 4.8)),
    new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.5 }),
  );
  tankEdges.position.set(0, 0.52, 0);
  tankGroup.add(tankEdges);

  // Tampão líquido
  const bufferMat = new THREE.MeshPhysicalMaterial({
    color: 0x7ad7f0,
    transparent: true,
    opacity: 0.2,
    roughness: 0.15,
    depthWrite: false,
  });
  const bufferLiquid = new THREE.Mesh(new THREE.BoxGeometry(7.55, 0.72, 4.55), bufferMat);
  bufferLiquid.position.set(0, 0.28, 0);
  tankGroup.add(bufferLiquid);

  // Bandeja e bloco de gel de agarose
  const trayMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.5,
    emissive: 0x000000,
    emissiveIntensity: 0,
  });
  const gelTray = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.08, 3.8), trayMat);
  gelTray.position.set(0.1, 0.08, 0);
  tankGroup.add(gelTray);

  const gelMat = new THREE.MeshPhysicalMaterial({
    color: 0xb7ece6,
    transparent: true,
    opacity: 0.52,
    roughness: 0.2,
    depthWrite: false,
  });
  const gelBlock = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.42, 3.6), gelMat);
  gelBlock.position.set(0.1, 0.34, 0);
  tankGroup.add(gelBlock);

  const gelOutlineMat = new THREE.LineBasicMaterial({
    color: 0x0f766e,
    transparent: true,
    opacity: 0.6,
  });
  const gelOutline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(6.0, 0.42, 3.6)),
    gelOutlineMat,
  );
  gelOutline.position.copy(gelBlock.position);
  tankGroup.add(gelOutline);

  // Rede 3D de poros de agarose
  const poresGroup = new THREE.Group();
  const poreMat = new THREE.MeshStandardMaterial({
    color: 0x47a8a0,
    transparent: true,
    opacity: 0.36,
    roughness: 0.5,
  });
  const poreGeo = new THREE.CylinderGeometry(0.014, 0.014, 3.5, 6);
  for (let ix = -1.75; ix <= 2.85; ix += 0.38) {
    const fiber = new THREE.Mesh(poreGeo, poreMat);
    fiber.rotation.x = Math.PI / 2;
    fiber.position.set(ix, 0.34 + ((Math.round(ix * 10) % 2) * 0.07 - 0.03), 0);
    poresGroup.add(fiber);
  }
  const poreGeoLong = new THREE.CylinderGeometry(0.011, 0.011, 5.2, 6);
  for (let iz = -1.5; iz <= 1.5; iz += 0.45) {
    const fiber = new THREE.Mesh(poreGeoLong, poreMat);
    fiber.rotation.z = Math.PI / 2;
    fiber.position.set(0.45, 0.36, iz);
    poresGroup.add(fiber);
  }
  tankGroup.add(poresGroup);

  // Poços e preenchimento de amostra
  const wellFills: WellFillItem[] = [];
  const wellEmptyMat = new THREE.MeshStandardMaterial({
    color: 0x64b5af,
    transparent: true,
    opacity: 0.78,
  });

  LANES.forEach((lane) => {
    const well = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.56), wellEmptyMat);
    well.position.set(WELL_X, 0.41, lane.z);
    tankGroup.add(well);

    const fillMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      transparent: true,
      opacity: 0.9,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.2,
    });
    const fill = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.5), fillMat);
    fill.position.set(WELL_X, 0.39, lane.z);
    fill.scale.y = 0.001;
    fill.visible = false;
    tankGroup.add(fill);
    wellFills.push({ mesh: fill, mat: fillMat });
  });

  // Eletrodos
  const negElectrode = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 4.3, 12),
    new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.6, roughness: 0.3 }),
  );
  negElectrode.rotation.x = Math.PI / 2;
  negElectrode.position.set(-3.45, 0.35, 0);
  tankGroup.add(negElectrode);

  const posElectrode = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 4.3, 12),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.4, roughness: 0.35 }),
  );
  posElectrode.rotation.x = Math.PI / 2;
  posElectrode.position.set(3.45, 0.35, 0);
  tankGroup.add(posElectrode);

  // Fonte Elétrica
  const powerBoxGroup = new THREE.Group();
  powerBoxGroup.position.set(0, 0.4, -3.7);
  scene.add(powerBoxGroup);

  const powerChassis = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 1.3, 1.6),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.2 }),
  );
  powerChassis.castShadow = true;
  powerBoxGroup.add(powerChassis);

  const ledCanvas = document.createElement("canvas");
  ledCanvas.width = 256;
  ledCanvas.height = 128;
  const ledCtx = ledCanvas.getContext("2d");
  const ledTex = new THREE.CanvasTexture(ledCanvas);

  function updatePowerDisplay(isOn: boolean): void {
    if (!ledCtx) return;
    ledCtx.fillStyle = "#090f1a";
    ledCtx.fillRect(0, 0, 256, 128);
    ledCtx.strokeStyle = isOn ? "#10b981" : "#475569";
    ledCtx.lineWidth = 4;
    ledCtx.strokeRect(6, 6, 244, 116);
    ledCtx.fillStyle = isOn ? "#34d399" : "#94a3b8";
    ledCtx.font = "bold 46px monospace";
    ledCtx.textAlign = "center";
    ledCtx.fillText(isOn ? "120 V" : "0 V", 128, 66);
    ledCtx.font = "bold 20px sans-serif";
    ledCtx.fillStyle = isOn ? "#a7f3d0" : "#94a3b8";
    ledCtx.fillText(isOn ? "FONTE LIGADA" : "DESLIGADA", 128, 102);
    ledTex.needsUpdate = true;
  }
  updatePowerDisplay(false);

  const ledScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.75),
    new THREE.MeshBasicMaterial({ map: ledTex }),
  );
  ledScreen.position.set(-0.35, 0.08, 0.81);
  powerBoxGroup.add(ledScreen);

  const termNeg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: 0x111827 }),
  );
  termNeg.rotation.x = Math.PI / 2;
  termNeg.position.set(0.8, 0.22, 0.84);

  const termPos = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.16, 16),
    new THREE.MeshStandardMaterial({ color: 0xdc2626 }),
  );
  termPos.rotation.x = Math.PI / 2;
  termPos.position.set(0.8, -0.22, 0.84);
  powerBoxGroup.add(termNeg, termPos);

  scene.add(
    createCable(
      [
        new THREE.Vector3(0.8, 0.62, -2.86),
        new THREE.Vector3(-1.4, 0.35, -2.9),
        new THREE.Vector3(-3.45, 0.9, -2.1),
        new THREE.Vector3(-3.45, 0.38, -2.1),
      ],
      0x1f2937,
    ),
  );
  scene.add(
    createCable(
      [
        new THREE.Vector3(0.8, 0.18, -2.86),
        new THREE.Vector3(2.2, 0.25, -2.9),
        new THREE.Vector3(3.45, 0.9, -2.1),
        new THREE.Vector3(3.45, 0.38, -2.1),
      ],
      0xb91c1c,
    ),
  );

  // Setas do campo elétrico
  const fieldArrowsGroup = new THREE.Group();
  for (let z = -0.9; z <= 0.9; z += 0.9) {
    const arrow = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(-1.8, 0.75, z),
      3.8,
      0x1d4ed8,
      0.32,
      0.18,
    );
    fieldArrowsGroup.add(arrow);
  }
  fieldArrowsGroup.visible = false;
  scene.add(fieldArrowsGroup);

  // Bolhas de eletrólise nos eletrodos
  const bubbles: BubbleItem[] = [];
  const bubbleGeo = new THREE.SphereGeometry(0.035, 8, 8);
  const bubbleMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.7,
  });
  for (let i = 0; i < 28; i++) {
    const mesh = new THREE.Mesh(bubbleGeo, bubbleMat);
    const isNeg = i % 2 === 0;
    mesh.visible = false;
    tankGroup.add(mesh);
    bubbles.push({
      mesh,
      data: {
        baseX: isNeg ? -3.45 : 3.45,
        z: (Math.random() - 0.5) * 3.8,
        phase: Math.random(),
        speed: 0.4 + Math.random() * 0.5,
      },
    });
  }

  // Micropipeta 3D
  const pipetteGroup = new THREE.Group();
  const pipBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.08, 1.45, 16),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35 }),
  );
  pipBody.position.y = 1.4;

  const pipGrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 0.35, 16),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35 }),
  );
  pipGrip.position.y = 2.0;

  const pipTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.72, 16),
    new THREE.MeshPhysicalMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.78 }),
  );
  pipTip.rotation.x = Math.PI;
  pipTip.position.y = 0.36;

  const pipDrop = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8 }),
  );
  pipDrop.position.y = 0.02;

  pipetteGroup.add(pipBody, pipGrip, pipTip, pipDrop);
  pipetteGroup.position.set(WELL_X, 2.2, LANES[0].z);
  scene.add(pipetteGroup);

  // Fragmentos de DNA + Bandas no Gel
  const dnaFragments: DnaFragmentItem[] = [];
  const bandItems: BandItem[] = [];

  LANES.forEach((lane, laneIdx) => {
    lane.sizes.forEach((size) => {
      const info = SIZE_INFO[size];
      const clusterCount = 4;
      for (let k = 0; k < clusterCount; k++) {
        const fragMat = new THREE.MeshStandardMaterial({
          color: info.color,
          emissive: info.color,
          emissiveIntensity: 0.25,
          roughness: 0.3,
        });
        const fragGeo = new THREE.CapsuleGeometry(info.radius * 0.42, info.radius * 1.1, 4, 8);
        const frag = new THREE.Mesh(fragGeo, fragMat);
        frag.rotation.z = Math.PI / 2;
        const zOff = (k - 1.5) * 0.11;
        frag.position.set(WELL_X, 0.34, lane.z + zOff);
        frag.visible = false;
        tankGroup.add(frag);
        dnaFragments.push({
          mesh: frag,
          laneIdx,
          size,
          targetX: info.targetX,
          zBase: lane.z + zOff,
          wigglePhase: k * 1.7 + laneIdx,
          mat: fragMat,
          baseColor: info.color,
          uvColor: info.uvColor,
        });
      }

      const bandMat = new THREE.MeshStandardMaterial({
        color: info.color,
        emissive: info.color,
        emissiveIntensity: 0.15,
        transparent: true,
        opacity: 0,
        roughness: 0.25,
      });
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.56), bandMat);
      band.position.set(info.targetX, 0.34, lane.z);
      band.visible = false;
      tankGroup.add(band);
      bandItems.push({
        mesh: band,
        laneIdx,
        size,
        label: info.label,
        mat: bandMat,
        baseColor: info.color,
        uvColor: info.uvColor,
      });
    });
  });

  // Rótulos HTML projetados dentro da viewport
  const sceneLabelDefs: Array<{ text: string; pos: THREE.Vector3; cls: string }> = [
    { text: "Polo (–)", pos: new THREE.Vector3(-3.65, 1.25, -0.25), cls: "pole-neg" },
    { text: "Polo (+)", pos: new THREE.Vector3(3.65, 1.25, -0.25), cls: "pole-pos" },
    { text: "Poços", pos: new THREE.Vector3(WELL_X, 0.92, -1.95), cls: "" },
    { text: "Gel de Agarose", pos: new THREE.Vector3(0.4, 0.92, 1.98), cls: "" },
    { text: "Fonte 120 V", pos: new THREE.Vector3(0, 1.35, -3.7), cls: "" },
    { text: "1. Ladder", pos: new THREE.Vector3(-3.05, 0.52, LANES[0].z), cls: "" },
    { text: "2. Cena", pos: new THREE.Vector3(-3.05, 0.52, LANES[1].z), cls: "" },
    { text: "3. Amostra A", pos: new THREE.Vector3(-3.05, 0.52, LANES[2].z), cls: "" },
    { text: "4. Amostra B", pos: new THREE.Vector3(-3.05, 0.52, LANES[3].z), cls: "" },
  ];

  const sceneLabels: ProjectedLabel[] = sceneLabelDefs.map((item) => {
    const el = document.createElement("div");
    el.className = item.cls ? `label-3d ${item.cls}` : "label-3d";
    el.textContent = item.text;
    labelsLayer.appendChild(el);
    return { text: item.text, pos: item.pos, el };
  });

  const uvSizeLabelDefs: Array<{ text: string; pos: THREE.Vector3 }> = [
    { text: "1.200 pb", pos: new THREE.Vector3(SIZE_INFO[1200].targetX, 0.62, -1.78) },
    { text: "600 pb", pos: new THREE.Vector3(SIZE_INFO[600].targetX, 0.62, -1.78) },
    { text: "200 pb", pos: new THREE.Vector3(SIZE_INFO[200].targetX, 0.62, -1.78) },
  ];

  const uvSizeLabels: ProjectedLabel[] = uvSizeLabelDefs.map((item) => {
    const el = document.createElement("div");
    el.className = "label-3d uv-band";
    el.textContent = item.text;
    labelsLayer.appendChild(el);
    return { text: item.text, pos: item.pos, el };
  });

  return {
    benchMat,
    trayMat,
    gelMat,
    gelOutlineMat,
    poreMat,
    wellFills,
    fieldArrowsGroup,
    bubbles,
    pipetteGroup,
    pipDrop,
    dnaFragments,
    bandItems,
    sceneLabels,
    uvSizeLabels,
    updatePowerDisplay,
  };
}
