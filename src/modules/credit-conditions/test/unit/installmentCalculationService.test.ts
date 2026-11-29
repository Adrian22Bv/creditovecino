
import { describe, expect, it } from "vitest";
import { calculateInstallmentSchedule } from "../../services/installmentCalculationService";

describe("calculateInstallmentSchedule", () => {
  const baseInput = {
    capital: 50,
    rateType: "TNA" as const,
    rateValue: 0.24,
    capitalizationDays: 12,
    months: 3,
    purchaseDate: new Date(2026, 10, 24),
    firstDueDate: new Date(2026, 11, 5),
    graceType: "none" as const,
  };

  it("genera tres cuotas y liquida el saldo", () => {
    const result = calculateInstallmentSchedule(baseInput);

    expect(result.installments).toHaveLength(3);
    expect(result.installments[2].endingBalance).toBe(0);
  });

  it("calcula correctamente el capital amortizado", () => {
    const result = calculateInstallmentSchedule(baseInput);

    const totalAmortization = result.installments.reduce(
      (sum, item) => sum + item.amortization,
      0
    );

    expect(totalAmortization).toBe(50);
  });

  it("genera vencimientos mensuales", () => {
    const result = calculateInstallmentSchedule(baseInput);

    expect(result.installments[0].dueDate).toEqual(
      new Date(2026, 11, 5)
    );
    expect(result.installments[1].dueDate).toEqual(
      new Date(2027, 0, 5)
    );
    expect(result.installments[2].dueDate).toEqual(
      new Date(2027, 1, 5)
    );
  });

  it("calcula el interés de gracia total", () => {
    const result = calculateInstallmentSchedule({
      ...baseInput,
      graceType: "total",
    });

    expect(result.graceDays).toBe(11);
    expect(result.graceInterest).toBeGreaterThan(0);
    expect(result.initialDebt).toBeGreaterThan(50);
  });

  it("calcula la gracia parcial sin capitalizar los intereses", () => {
    const result = calculateInstallmentSchedule({
      ...baseInput,
      graceType: "partial",
    });

    expect(result.graceDays).toBe(11);
    expect(result.graceInterest).toBeGreaterThan(0);
    expect(result.initialDebt).toBe(50);

    const installmentsTotal = result.installments.reduce(
      (sum, item) => sum + item.installmentAmount,
      0
    );

    expect(result.totalAmount).toBeCloseTo(
      installmentsTotal + result.graceInterest,
      2
    );
  });

  it("no calcula intereses de gracia cuando el tipo es none", () => {
    const result = calculateInstallmentSchedule(baseInput);

    expect(result.graceDays).toBe(0);
    expect(result.graceInterest).toBe(0);
    expect(result.initialDebt).toBe(50);
  });

  it("rechaza plazos superiores a 12 meses", () => {
    expect(() =>
      calculateInstallmentSchedule({
        ...baseInput,
        months: 13,
      })
    ).toThrow();
  });

  it("rechaza vencimientos anteriores a la compra", () => {
    expect(() =>
      calculateInstallmentSchedule({
        ...baseInput,
        firstDueDate: new Date(2026, 10, 20),
      })
    ).toThrow();
  });
});
