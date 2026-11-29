
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getCreditOverview,
  type CreditOverview,
  type CreditOverviewData,
} from "../services/creditOverviewService";

const INITIAL_DATA: CreditOverviewData = {
  credits: [],
  totalCredits: 0,
  totalFinanced: 0,
  totalPaid: 0,
  totalOutstanding: 0,
};

export function useCreditOverview(storeId: string) {
  const [data, setData] = useState<CreditOverviewData>(INITIAL_DATA);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const refresh = useCallback(async () => {
    if (!storeId) {
      setData(INITIAL_DATA);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getCreditOverview(storeId);
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "CREDIT_OVERVIEW_LOAD_FAILED"
      );
    } finally {
      setIsLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const filteredCredits: CreditOverview[] = data.credits.filter(
    (credit) => {
      const matchesSearch =
        credit.customerName.toLowerCase().includes(search.toLowerCase()) ||
        credit.documentNumber.includes(search);

      const matchesStatus =
        status === "all" || credit.status === status;

      return matchesSearch && matchesStatus;
    }
  );

  return {
    ...data,
    filteredCredits,
    search,
    setSearch,
    status,
    setStatus,
    isLoading,
    error,
    refresh,
  };
}
