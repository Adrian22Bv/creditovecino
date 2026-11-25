
import { describe, expect, it } from "vitest";
import { addMonths, calculateDays360 } from "../../utils/dateUtils";

describe("calculateDays360", () => {
  it("calcula 30 días entre el 5 de enero y el 5 de febrero", () => {
    expect(
      calculateDays360(new Date(2026, 0, 5), new Date(2026, 1, 5))
    ).toBe(30);
  });

  it("considera los meses comerciales de 30 días", () => {
    expect(
      calculateDays360(new Date(2026, 0, 31), new Date(2026, 1, 28))
    ).toBe(28);
  });

  it("calcula correctamente días entre años", () => {
    expect(
      calculateDays360(new Date(2026, 11, 5), new Date(2027, 0, 5))
    ).toBe(30);
  });
});

describe("addMonths", () => {
  it("suma un mes a una fecha normal", () => {
    expect(addMonths(new Date(2026, 0, 5), 1)).toEqual(
      new Date(2026, 1, 5)
    );
  });

  it("ajusta el 31 de enero al último día de febrero", () => {
    expect(addMonths(new Date(2026, 0, 31), 1)).toEqual(
      new Date(2026, 1, 28)
    );
  });

  it("mantiene el día 31 cuando el mes de destino lo permite", () => {
    expect(addMonths(new Date(2026, 0, 31), 2)).toEqual(
      new Date(2026, 2, 31)
    );
  });

  it("permite sumar meses negativos", () => {
    expect(addMonths(new Date(2026, 2, 15), -1)).toEqual(
      new Date(2026, 1, 15)
    );
  });

  it("rechaza cantidades de meses no enteras", () => {
    expect(() => addMonths(new Date(2026, 0, 5), 1.5)).toThrow();
  });
});
