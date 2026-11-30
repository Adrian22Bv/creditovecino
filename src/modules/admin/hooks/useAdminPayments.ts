
"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getAdminPaymentsData,
  type AdminPaymentFilters,
  type AdminPaymentList,
} from "../services/adminPaymentService";

const INITIAL_FILTERS: AdminPaymentFilters = {
  search: "",
  status: "all",
};

export function useAdminPayments(storeId: string) {
  const [paymentLists, setPaymentLists] = useState<AdminPaymentList[]>([]);
  const [stores, setStores] = useState<{ id: string; name: string }[]>([]);

  const [totalLists, setTotalLists] = useState(0);
  const [totalCollected, setTotalCollected] = useState(0);
  const [totalPending, setTotalPending] = useState(0);

  const [filters, setFiltersState] =
    useState<AdminPaymentFilters>(INITIAL_FILTERS);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await getAdminPaymentsData(filters, storeId);

      setPaymentLists(data.paymentLists);
      setStores(data.stores);
      setTotalLists(data.totalLists);
      setTotalCollected(data.totalCollected);
      setTotalPending(data.totalPending);
    } catch (err) {
      console.error("Error loading admin payments:", err);
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los pagos."
      );
    } finally {
      setIsLoading(false);
    }
  }, [filters, storeId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setFilters = (updates: Partial<AdminPaymentFilters>) => {
    setFiltersState((current) => ({
      ...current,
      ...updates,
    }));
  };

  const resetFilters = () => {
    setFiltersState(INITIAL_FILTERS);
  };

  return {
    paymentLists,
    stores,
    totalLists,
    totalCollected,
    totalPending,
    filters,
    isLoading,
    error,
    setFilters,
    resetFilters,
    refresh,
  };
}
