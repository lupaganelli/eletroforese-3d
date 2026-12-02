export type FragmentSize = 1500 | 1000 | 600 | 350 | 150;

export type CameraPresetKey = "overview" | "wells" | "pores" | "top";

export interface StageConfig {
  tag: string;
  title: string;
  desc: string;
  tStart: number;
  tEnd: number;
}

export interface LaneConfig {
  name: string;
  z: number;
  sizes: readonly FragmentSize[];
}

export interface SizeInfo {
  color: number;
  uvColor: number;
  targetX: number;
  radius: number;
  speedBias: number;
  label: string;
}

export const FRAGMENT_SIZES: readonly FragmentSize[] = [1500, 1000, 600, 350, 150] as const;

export const STAGES: readonly StageConfig[] = [
  {
    tag: "Etapa 1 de 4",
    title: "1. Pipetagem das amostras nos poços",
    desc: "A micropipeta deposita o DNA do Ladder, da Cena do crime e dos três suspeitos (A, B e C) dentro dos poços do gel de agarose submerso no tampão.",
    tStart: 0.0,
    tEnd: 0.26,
  },
  {
    tag: "Etapa 2 de 4",
    title: "2. Ligando a fonte elétrica (– para +)",
    desc: "Com os poços próximos ao polo negativo (–), ligamos a fonte (120 V). O DNA tem carga negativa e começa a ser empurrado rumo ao polo positivo (+).",
    tStart: 0.26,
    tEnd: 0.38,
  },
  {
    tag: "Etapa 3 de 4",
    title: "3. Migração através dos poros do gel",
    desc: "O gel de agarose age como uma peneira: fragmentos menores (150 pb) passam rápido pelos poros e vão longe; os maiores (1.500 pb) ficam próximos ao poço.",
    tStart: 0.38,
    tEnd: 0.86,
  },
  {
    tag: "Etapa 4 de 4",
    title: "4. Luz UV / Azul e identificação do culpado",
    desc: "Sob luz UV/azul, as bandas de DNA brilham. Compare a posição de todas as bandas com o DNA Ladder e com a Cena do crime: qual suspeito possui exatamente o mesmo perfil genético?",
    tStart: 0.86,
    tEnd: 1.0,
  },
] as const;

export const LANES: readonly LaneConfig[] = [
  { name: "Ladder", z: -1.4, sizes: [1500, 1000, 600, 350, 150] },
  { name: "Cena", z: -0.7, sizes: [1500, 600, 150] },
  { name: "Suspeito A", z: 0.0, sizes: [1500, 1000, 350] },
  { name: "Suspeito B", z: 0.7, sizes: [1500, 600, 150] },
  { name: "Suspeito C", z: 1.4, sizes: [1000, 600, 150] },
] as const;

// Paleta científica de 5 cores com alto contraste e distinção (Okabe-Ito inspirada)
export const SIZE_INFO: Record<FragmentSize, SizeInfo> = {
  1500: {
    color: 0xc2410c,
    uvColor: 0xfb923c,
    targetX: -1.35,
    radius: 0.135,
    speedBias: 0.68,
    label: "1.500 pb",
  },
  1000: {
    color: 0xd97706,
    uvColor: 0xfbbf24,
    targetX: -0.45,
    radius: 0.12,
    speedBias: 0.76,
    label: "1.000 pb",
  },
  600: {
    color: 0x9333ea,
    uvColor: 0xc084fc,
    targetX: 0.5,
    radius: 0.105,
    speedBias: 0.84,
    label: "600 pb",
  },
  350: {
    color: 0x2563eb,
    uvColor: 0x60a5fa,
    targetX: 1.5,
    radius: 0.088,
    speedBias: 0.92,
    label: "350 pb",
  },
  150: {
    color: 0x059669,
    uvColor: 0x34d399,
    targetX: 2.55,
    radius: 0.072,
    speedBias: 1.0,
    label: "150 pb",
  },
};

export const STAGE_CAM_KEYS: readonly CameraPresetKey[] = ["wells", "overview", "pores", "top"];

export const WELL_X = -2.35;
export const TOTAL_DURATION_SEC = 18;
export const DAY_BG_COLOR = 0xeef2f6;
export const UV_BG_COLOR = 0x080d17;

export function getStageIndex(t: number): number {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (t >= STAGES[i].tStart) return i;
  }
  return 0;
}
