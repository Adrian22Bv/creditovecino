
import { describe, expect, it } from "vitest";
import { calculateOutstandingDebt } from "../../services/outstandingDebtService";

describe("calculateOutstandingDebt", () => {
  it("calcula la deuda de compras sin pagos", () => {
    const result = calculateOutstandingDebt([
      { purchaseTotal: 300, paidCapital: 0 },
      { purchaseTotal: 450, paidCapital: 0 },
    ]);

    expect(result).toBe(750);
  });

  it("descuenta únicamente el capital pagado", () => {
    const result = calculateOutstandingDebt([
      { purchaseTotal: 300, paidCapital: 100 },
      { purchaseTotal: 450, paidCapital: 150 },
    ]);

    expect(result).toBe(500);
  });

  it("devuelve cero cuando todo el capital fue pagado", () => {
    const result = calculateOutstandingDebt([
      { purchaseTotal: 300, paidCapital: 300 },
    ]);

    expect(result).toBe(0);
  });

  it("no permite que la deuda sea negativa", () => {
    const result = calculateOutstandingDebt([
      { purchaseTotal: 300, paidCapital: 400 },
    ]);

    expect(result).toBe(0);
  });

  it("rechaza importes negativos", () => {
    expect(() =>
      calculateOutstandingDebt([
        { purchaseTotal: 300, paidCapital: -50 },
      ])
    ).toThrow();
  });
});
