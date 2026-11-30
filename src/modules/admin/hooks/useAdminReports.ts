"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getAdminReportsData,
  type AdminReportsData,
} from "../services/adminReportsService";

const EMPTY_DATA: AdminReportsData = {
  accounts: [],
  stores: [],
  totalPurchases: 0,
  totalPayments: 0,
  totalInterest: 0,
  totalLateFees: 0,
  outstandingBalance: 0,
};

export function useAdminReports() {
  const [data, setData] = useState<AdminReportsData>(EMPTY_DATA);
  const [storeId, setStoreId] = useState("all");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getAdminReportsData(storeId, search);
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los reportes."
      );
    } finally {
      setIsLoading(false);
    }
  }, [storeId, search]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return {
    data,
    storeId,
    setStoreId,
    search,
    setSearch,
    isLoading,
    error,
    refresh,
  };
}
