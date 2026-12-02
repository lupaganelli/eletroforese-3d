import { describe, expect, test } from "bun:test";
import {
  FRAGMENT_SIZES,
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

  test("regra biológica: ao menos 5 tamanhos e fragmentos menores migram mais longe", () => {
    expect(FRAGMENT_SIZES.length).toBeGreaterThanOrEqual(5);

    const sortedDesc = [...FRAGMENT_SIZES].sort((a, b) => b - a);
    let prevX = WELL_X;
    for (const size of sortedDesc) {
      const info = SIZE_INFO[size];
      expect(info).toBeDefined();
      expect(info.targetX).toBeGreaterThan(prevX);
      prevX = info.targetX;
    }
  });

  test("5 raias válidas e exatamente um suspeito coincide com a Cena do crime", () => {
    expect(LANES.length).toBe(5);
    for (const lane of LANES) {
      expect(lane.sizes.length).toBeGreaterThan(0);
      for (const size of lane.sizes) {
        expect(SIZE_INFO[size]).toBeDefined();
      }
    }

    const ladder = LANES.find((l) => l.name === "Ladder");
    const cena = LANES.find((l) => l.name === "Cena");
    const suspects = LANES.filter((l) => l.name.startsWith("Suspeito"));

    expect(ladder?.sizes).toEqual(FRAGMENT_SIZES);
    expect(cena).toBeDefined();
    expect(suspects.length).toBe(3);

    const matchingSuspects = suspects.filter(
      (s) =>
        s.sizes.length === cena?.sizes.length && s.sizes.every((sz, idx) => sz === cena.sizes[idx]),
    );
    expect(matchingSuspects).toHaveLength(1);
    expect(matchingSuspects[0].name).toBe("Suspeito B");
  });
});
