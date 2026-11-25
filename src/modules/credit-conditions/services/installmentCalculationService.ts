
import { addMonths, calculateDays360 } from "../utils/dateUtils";
import { calculateTEA, calculateTEM, type RateType } from "../utils/interestUtils";

export interface InstallmentCalculationInput {
  capital: number;
  rateType: RateType;
  rateValue: number;
  capitalizationDays: number;
  months: number;
  purchaseDate: Date;
  firstDueDate: Date;
  graceType: "none" | "total";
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
    throw new Error("El capital debe ser mayor que cero.");
  }

  if (!Number.isInteger(months) || months < 1 || months > 12) {
    throw new Error("El plazo debe estar entre 1 y 12 meses.");
  }

  if (firstDueDate <= purchaseDate) {
    throw new Error("El primer vencimiento debe ser posterior a la compra.");
  }

  const tea = calculateTEA(rateType, rateValue, capitalizationDays);
  const tem = calculateTEM(tea);

  const graceDays =
    graceType === "total"
      ? calculateDays360(purchaseDate, firstDueDate)
      : 0;

  const initialDebt = roundMoney(
    capital * Math.pow(1 + tea, graceDays / 360)
  );

  const graceInterest = roundMoney(initialDebt - capital);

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

  const totalAmount = roundMoney(
    installments.reduce((sum, item) => sum + item.installmentAmount, 0)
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
