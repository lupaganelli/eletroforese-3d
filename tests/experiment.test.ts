import { describe, expect, test } from "bun:test";
import {
  getStageIndex,
  LANES,
  SIZE_INFO,
  STAGE_CAM_KEYS,
  STAGES,
  WELL_X,
} from "../src/config/experiment";

describe("Configuração experimental da eletroforese", () => {
  test("STAGES cobre continuamente o intervalo [0, 1] sem lacunas ou sobreposições", () => {
    expect(STAGES.length).toBe(4);
    expect(STAGES[0].tStart).toBe(0);
    expect(STAGES[STAGES.length - 1].tEnd).toBe(1);

    for (let i = 0; i < STAGES.length; i++) {
      expect(STAGES[i].tEnd).toBeGreaterThan(STAGES[i].tStart);
      if (i > 0) {
        expect(STAGES[i].tStart).toBe(STAGES[i - 1].tEnd);
      }
    }
  });

  test("STAGE_CAM_KEYS tem exatamente um preset de câmera por etapa", () => {
    expect(STAGE_CAM_KEYS.length).toBe(STAGES.length);
  });

  test("getStageIndex mapeia corretamente limites e pontos intermediários", () => {
    expect(getStageIndex(0)).toBe(0);
    expect(getStageIndex(0.1)).toBe(0);
    expect(getStageIndex(STAGES[1].tStart)).toBe(1);
    expect(getStageIndex(STAGES[2].tStart)).toBe(2);
    expect(getStageIndex(STAGES[3].tStart)).toBe(3);
    expect(getStageIndex(1)).toBe(3);
  });

  test("regra biológica: fragmentos menores migram mais longe a partir do poço", () => {
    expect(SIZE_INFO[1200].targetX).toBeGreaterThan(WELL_X);
    expect(SIZE_INFO[600].targetX).toBeGreaterThan(SIZE_INFO[1200].targetX);
    expect(SIZE_INFO[200].targetX).toBeGreaterThan(SIZE_INFO[600].targetX);
  });

  test("todas as raias referenciam tamanhos válidos e mantêm compatibilidade Cena === Amostra B", () => {
    expect(LANES.length).toBe(4);
    for (const lane of LANES) {
      expect(lane.sizes.length).toBeGreaterThan(0);
      for (const size of lane.sizes) {
        expect(SIZE_INFO[size]).toBeDefined();
      }
    }

    const cena = LANES.find((l) => l.name === "Cena");
    const amostraB = LANES.find((l) => l.name === "Amostra B");
    expect(cena).toBeDefined();
    expect(amostraB).toBeDefined();
    expect(amostraB?.sizes).toEqual(cena?.sizes);
  });
});
