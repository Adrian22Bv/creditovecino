
import { calculateDays360 } from "../utils/dateUtils";
import { calculateEndOfMonthInterest } from "../utils/interestUtils";

export interface EndOfMonthInput {
  capital: number;
  tea: number;
  purchaseDate: Date;
  cutoffDay: number;
  daysAfterCutoff: number;
}

export interface EndOfMonthResult {
  dueDate: Date;
  interestDays: number;
  interest: number;
  totalAmount: number;
}

function createDateWithClampedDay(
  year: number,
  month: number,
  day: number
): Date {
  const lastDay = new Date(year, month + 1, 0).getDate();

  return new Date(year, month, Math.min(day, lastDay));
}

export function calculateEndOfMonth(
  input: EndOfMonthInput
): EndOfMonthResult {
  const {
    capital,
    tea,
    purchaseDate,
    cutoffDay,
    daysAfterCutoff,
  } = input;

  if (
    !Number.isInteger(cutoffDay) ||
    cutoffDay < 1 ||
    cutoffDay > 31
  ) {
    throw new Error("El día de corte debe estar entre 1 y 31.");
  }

  if (
    !Number.isInteger(daysAfterCutoff) ||
    daysAfterCutoff < 1 ||
    daysAfterCutoff > 30
  ) {
    throw new Error(
      "Los días después del corte deben estar entre 1 y 30."
    );
  }

  if (!Number.isFinite(capital) || capital < 0) {
    throw new Error("El capital no puede ser negativo.");
  }

  if (!Number.isFinite(tea) || tea < 0) {
    throw new Error("La TEA no puede ser negativa.");
  }

  const purchaseYear = purchaseDate.getFullYear();
  const purchaseMonth = purchaseDate.getMonth();

  const purchaseMonthLastDay = new Date(
    purchaseYear,
    purchaseMonth + 1,
    0
  ).getDate();

  const effectiveCutoffDay = Math.min(
    cutoffDay,
    purchaseMonthLastDay
  );

  const closingMonth =
    purchaseDate.getDate() <= effectiveCutoffDay
      ? purchaseMonth
      : purchaseMonth + 1;

  const closingYear =
    purchaseYear + Math.floor(closingMonth / 12);

  const normalizedClosingMonth = closingMonth % 12;

  const cutoffDate = createDateWithClampedDay(
    closingYear,
    normalizedClosingMonth,
    cutoffDay
  );

  const dueDate = new Date(cutoffDate);
  dueDate.setDate(dueDate.getDate() + daysAfterCutoff);

  const interestDays = calculateDays360(purchaseDate, dueDate);

  const interest = calculateEndOfMonthInterest(
    capital,
    tea,
    interestDays
  );

  return {
    dueDate,
    interestDays,
    interest,
    totalAmount:
      Math.round((capital + interest + Number.EPSILON) * 100) / 100,
  };
}
