
import { describe, expect, it } from "vitest";
import { calculateEndOfMonth } from "../../services/endOfMonthCalculationService";

describe("calculateEndOfMonth", () => {
  const baseInput = {
    capital: 1000,
    tea: 0.24,
    cutoffDay: 30,
    daysAfterCutoff: 5,
  };

  it("calcula el vencimiento antes del cierre", () => {
    const result = calculateEndOfMonth({
      ...baseInput,
      purchaseDate: new Date(2026, 10, 20),
    });

    expect(result.dueDate).toEqual(new Date(2026, 11, 5));
  });

  it("calcula el vencimiento el mismo día del cierre", () => {
    const result = calculateEndOfMonth({
      ...baseInput,
      purchaseDate: new Date(2026, 10, 30),
    });

    expect(result.dueDate).toEqual(new Date(2026, 11, 5));
  });

  it("pasa al siguiente ciclo después del cierre", () => {
    const result = calculateEndOfMonth({
      ...baseInput,
      purchaseDate: new Date(2026, 11, 2),
    });

    expect(result.dueDate).toEqual(new Date(2027, 0, 4));
  });

  it("calcula los intereses y el total", () => {
    const result = calculateEndOfMonth({
      ...baseInput,
      purchaseDate: new Date(2026, 10, 5),
    });

    expect(result.interestDays).toBe(30);
    expect(result.interest).toBe(18.09);
    expect(result.totalAmount).toBe(1018.09);
  });

  it("suma los días posteriores al corte cuando el mes tiene menos días", () => {
    const result = calculateEndOfMonth({
      ...baseInput,
      cutoffDay: 31,
      purchaseDate: new Date(2026, 0, 15),
    });

    // Enero termina el día 31; cinco días después es el 5 de febrero.
    expect(result.dueDate).toEqual(new Date(2026, 1, 5));
  });

  it("considera el cambio de año al sumar los días posteriores al corte", () => {
    const result = calculateEndOfMonth({
      ...baseInput,
      cutoffDay: 31,
      purchaseDate: new Date(2026, 11, 15),
    });

    expect(result.dueDate).toEqual(new Date(2027, 0, 5));
  });

  it("rechaza días de cierre inválidos", () => {
    expect(() =>
      calculateEndOfMonth({
        ...baseInput,
        cutoffDay: 0,
        purchaseDate: new Date(2026, 10, 20),
      })
    ).toThrow();
  });

  it("rechaza días posteriores al corte inválidos", () => {
    expect(() =>
      calculateEndOfMonth({
        ...baseInput,
        daysAfterCutoff: 31,
        purchaseDate: new Date(2026, 10, 20),
      })
    ).toThrow();
  });
});
