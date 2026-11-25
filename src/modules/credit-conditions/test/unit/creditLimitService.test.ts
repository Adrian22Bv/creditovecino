
import { describe, expect, it } from "vitest";
import { validateCreditLimit } from "../../services/creditLimitService";

describe("validateCreditLimit", () => {
  it("aprueba una compra dentro del crédito disponible", () => {
    const result = validateCreditLimit({
      creditLimit: 1000,
      outstandingDebt: 300,
      purchaseAmount: 500,
    });

    expect(result.isApproved).toBe(true);
    expect(result.availableCredit).toBe(700);
    expect(result.remainingCredit).toBe(200);
  });

  it("rechaza una compra que supera el crédito disponible", () => {
    const result = validateCreditLimit({
      creditLimit: 1000,
      outstandingDebt: 800,
      purchaseAmount: 300,
    });

    expect(result.isApproved).toBe(false);
    expect(result.availableCredit).toBe(200);
  });

  it("permite utilizar exactamente el crédito disponible", () => {
    const result = validateCreditLimit({
      creditLimit: 1000,
      outstandingDebt: 500,
      purchaseAmount: 500,
    });

    expect(result.isApproved).toBe(true);
    expect(result.remainingCredit).toBe(0);
  });

  it("rechaza importes negativos", () => {
    expect(() =>
      validateCreditLimit({
        creditLimit: 1000,
        outstandingDebt: -100,
        purchaseAmount: 200,
      })
    ).toThrow();
  });
});
