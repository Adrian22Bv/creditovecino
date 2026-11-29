
import { addMonths, calculateDays360 } from "../utils/dateUtils";
import {
  calculateTEA,
  calculateTEM,
  type RateType,
} from "../utils/interestUtils";

export interface InstallmentCalculationInput {
  capital: number;
  rateType: RateType;
  rateValue: number;
  capitalizationDays: number;
  months: number;
  purchaseDate: Date;
  firstDueDate: Date;
  graceType: "none" | "total" | "partial";
}

export interface Installment {
  installmentNumber: number;
  initialBalance: number;
  interest: number;
  amortization: number;
  installmentAmount: number;
  endingBalance: number;
  dueDate: Date;
}

export interface InstallmentSchedule {
  tea: number;
  tem: number;
  graceDays: number;
  graceInterest: number;
  initialDebt: number;
  totalInterest: number;
  totalAmount: number;
  installments: Installment[];
}

const roundMoney = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export function calculateInstallmentSchedule(
  input: InstallmentCalculationInput
): InstallmentSchedule {
  const {
    capital,
    rateType,
    rateValue,
    capitalizationDays,
    months,
    purchaseDate,
    firstDueDate,
    graceType,
  } = input;

  if (!Number.isFinite(capital) || capital <= 0) {
    throw new Error("El capital debe ser mayor a cero.");
  }

  if (!Number.isInteger(months) || months < 1 || months > 12) {
    throw new Error("El plazo debe estar entre 1 y 12 meses.");
  }

  if (
    !(purchaseDate instanceof Date) ||
    Number.isNaN(purchaseDate.getTime()) ||
    !(firstDueDate instanceof Date) ||
    Number.isNaN(firstDueDate.getTime())
  ) {
    throw new Error("Las fechas proporcionadas no son válidas.");
  }

  if (firstDueDate <= purchaseDate) {
    throw new Error("El primer vencimiento debe ser posterior a la compra.");
  }

  if (!["none", "total", "partial"].includes(graceType)) {
    throw new Error("El tipo de gracia no es válido.");
  }

  const tea = calculateTEA(rateType, rateValue, capitalizationDays);
  const tem = calculateTEM(tea);

  const graceDays =
    graceType === "none"
      ? 0
      : calculateDays360(purchaseDate, firstDueDate);

  const calculatedGraceDebt =
    capital * Math.pow(1 + tea, graceDays / 360);

  const graceInterest =
    graceType === "none"
      ? 0
      : roundMoney(calculatedGraceDebt - capital);

  // La gracia total capitaliza intereses.
  // La gracia parcial mantiene el capital original.
  const initialDebt =
    graceType === "total"
      ? roundMoney(calculatedGraceDebt)
      : roundMoney(capital);

  const monthlyPayment =
    tem === 0
      ? roundMoney(initialDebt / months)
      : roundMoney(
          (initialDebt * tem) / (1 - Math.pow(1 + tem, -months))
        );

  let balance = initialDebt;
  let totalInterest = 0;

  const installments: Installment[] = [];

  for (let i = 1; i <= months; i++) {
    const initialBalance = balance;
    const interest = roundMoney(initialBalance * tem);

    const amortization =
      i === months
        ? initialBalance
        : roundMoney(monthlyPayment - interest);

    const installmentAmount = roundMoney(interest + amortization);

    balance = roundMoney(initialBalance - amortization);

    if (i === months) {
      balance = 0;
    }

    totalInterest = roundMoney(totalInterest + interest);

    installments.push({
      installmentNumber: i,
      initialBalance,
      interest,
      amortization,
      installmentAmount,
      endingBalance: balance,
      dueDate: addMonths(firstDueDate, i - 1),
    });
  }

  const installmentsTotal = roundMoney(
    installments.reduce(
      (sum, installment) => sum + installment.installmentAmount,
      0
    )
  );

  // En gracia parcial, el interés se paga por separado.
  // En gracia total ya está incorporado en las cuotas.
  const totalAmount = roundMoney(
    installmentsTotal + (graceType === "partial" ? graceInterest : 0)
  );

  return {
    tea,
    tem,
    graceDays,
    graceInterest,
    initialDebt,
    totalInterest,
    totalAmount,
    installments,
  };
}
