
export type RateType = "TEA" | "TNA";

/**
 * Convierte una TNA a TEA utilizando un año comercial de 360 días.
 * Si recibe TEA, devuelve la misma tasa.
 */
export function calculateTEA(
  rateType: RateType,
  rateValue: number,
  capitalizationDays: number
): number {
  if (!Number.isFinite(rateValue) || rateValue <= 0) {
    throw new Error("La tasa debe ser mayor que cero.");
  }

  if (rateType === "TEA") {
    return rateValue;
  }

  if (![1, 12, 360].includes(capitalizationDays)) {
    throw new Error("Días de capitalización no válidos.");
  }

  const periods = 360 / capitalizationDays;

  return Math.pow(1 + rateValue / periods, periods) - 1;
}

/**
 * Convierte TEA a TEM utilizando meses comerciales de 30 días.
 */
export function calculateTEM(tea: number): number {
  if (!Number.isFinite(tea) || tea < 0) {
    throw new Error("La TEA no puede ser negativa.");
  }

  return Math.pow(1 + tea, 30 / 360) - 1;
}

/**
 * Calcula el interés compensatorio de FIN DE MES.
 */
export function calculateEndOfMonthInterest(
  capital: number,
  tea: number,
  days: number
): number {
  if (
    !Number.isFinite(capital) ||
    !Number.isFinite(tea) ||
    !Number.isInteger(days) ||
    capital < 0 ||
    tea < 0 ||
    days < 0
  ) {
    throw new Error("Los parámetros del cálculo no son válidos.");
  }

  const interest = capital * (Math.pow(1 + tea, days / 360) - 1);

  return Math.round((interest + Number.EPSILON) * 100) / 100;
}
