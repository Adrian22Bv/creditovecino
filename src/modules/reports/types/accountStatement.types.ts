
export type AccountStatementMovementType =
  | "purchase"
  | "payment"
  | "interest"
  | "late_fee";

export interface AccountStatementMovement {
  id: string;
  date: string;
  type: AccountStatementMovementType;
  description: string;
  reference?: string | null;
  purchaseId?: string | null;
  paymentId?: string | null;
  debit: number;
  credit: number;
  balance: number;
}

export interface AccountStatementSummary {
  totalPurchases: number;
  totalPayments: number;
  totalInterest: number;
  totalLateFees: number;
  outstandingBalance: number;
}

export interface AccountStatementData {
  movements: AccountStatementMovement[];
  summary: AccountStatementSummary;
}
