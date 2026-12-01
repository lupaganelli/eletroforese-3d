export type FragmentSize = 1200 | 600 | 200;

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
  label: string;
}

export const STAGES: readonly StageConfig[] = [
  {
    tag: "Etapa 1 de 4",
    title: "1. Pipetagem das amostras nos poços",
    desc: "A micropipeta deposita o DNA misturado ao corante de carregamento dentro dos poços do gel de agarose (submerso no tampão).",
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
    desc: "O gel de agarose age como uma peneira: fragmentos menores (200 pb) passam rápido pelos poros e vão longe; os maiores (1.200 pb) ficam para trás.",
    tStart: 0.38,
    tEnd: 0.86,
  },
  {
    tag: "Etapa 4 de 4",
    title: "4. Luz UV / Azul e leitura das bandas",
    desc: "Sob luz UV/azul, as bandas de DNA brilham. Comparando as alturas com o DNA Ladder, vemos que a Amostra B tem exatamente as mesmas bandas da Cena.",
    tStart: 0.86,
    tEnd: 1.0,
  },
] as const;

export const LANES: readonly LaneConfig[] = [
  { name: "Ladder", z: -1.35, sizes: [1200, 600, 200] },
  { name: "Cena", z: -0.45, sizes: [1200, 200] },
  { name: "Amostra A", z: 0.45, sizes: [600] },
  { name: "Amostra B", z: 1.35, sizes: [1200, 200] },
] as const;

// Paleta científica com alto contraste e distinção (Okabe-Ito inspirada)
export const SIZE_INFO: Record<FragmentSize, SizeInfo> = {
  1200: { color: 0xd97706, uvColor: 0xfbbf24, targetX: -0.65, radius: 0.13, label: "1.200 pb" },
  600: { color: 0x2563eb, uvColor: 0x60a5fa, targetX: 0.85, radius: 0.1, label: "600 pb" },
  200: { color: 0x059669, uvColor: 0x34d399, targetX: 2.45, radius: 0.075, label: "200 pb" },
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
