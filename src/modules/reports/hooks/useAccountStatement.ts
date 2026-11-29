
"use client";

import { useCallback, useState } from "react";
import { getAccountStatement } from "../services/accountStatementService";
import type { AccountStatementData } from "../types/accountStatement.types";

const EMPTY_DATA: AccountStatementData = {
  movements: [],
  summary: {
    totalPurchases: 0,
    totalPayments: 0,
    totalInterest: 0,
    totalLateFees: 0,
    outstandingBalance: 0,
  },
};

export function useAccountStatement() {
  const [data, setData] = useState<AccountStatementData>(EMPTY_DATA);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStatement = useCallback(async (customerId: string) => {
    if (!customerId) {
      setData(EMPTY_DATA);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getAccountStatement(customerId);
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo cargar el estado de cuenta."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { data, isLoading, error, loadStatement };
}
