
import { describe, expect, it } from "vitest";
import {
  calculateTEA,
  calculateTEM,
  calculateEndOfMonthInterest,
} from "../../utils/interestUtils";

describe("calculateTEA", () => {
  it("devuelve la misma tasa cuando es TEA", () => {
    expect(calculateTEA("TEA", 0.24, 12)).toBe(0.24);
  });

  it("convierte TNA a TEA con capitalización cada 12 días", () => {
    expect(calculateTEA("TNA", 0.24, 12)).toBeCloseTo(0.270036, 5);
  });

  it("rechaza días de capitalización no válidos", () => {
    expect(() => calculateTEA("TNA", 0.24, 30)).toThrow();
  });

  it("rechaza tasas negativas o iguales a cero", () => {
    expect(() => calculateTEA("TNA", 0, 12)).toThrow();
  });
});

describe("calculateTEM", () => {
  it("convierte TEA a TEM", () => {
    expect(calculateTEM(0.24)).toBeCloseTo(0.018087, 5);
  });

  it("rechaza una TEA negativa", () => {
    expect(() => calculateTEM(-0.1)).toThrow();
  });
});

describe("calculateEndOfMonthInterest", () => {
  it("calcula el interés de 30 días sobre S/ 1000", () => {
    expect(calculateEndOfMonthInterest(1000, 0.24, 30)).toBe(18.09);
  });

  it("devuelve cero cuando no transcurren días", () => {
    expect(calculateEndOfMonthInterest(1000, 0.24, 0)).toBe(0);
  });

  it("rechaza parámetros negativos", () => {
    expect(() => calculateEndOfMonthInterest(1000, 0.24, -1)).toThrow();
  });
});
