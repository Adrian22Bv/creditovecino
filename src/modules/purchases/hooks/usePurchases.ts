
"use client";

import { useCallback, useEffect, useState } from "react";
import { getPurchasesData } from "../services/purchaseService";

import type {
  PurchaseFilters,
  PurchasesData,
} from "../types/purchase.types";

const INITIAL_FILTERS: PurchaseFilters = {
  search: "",
  modality: "all",
  status: "all",
};

const INITIAL_DATA: PurchasesData = {
  purchases: [],
  totalPurchases: 0,
  cashPurchases: 0,
  creditPurchases: 0,
};

export function usePurchases(storeId: string) {
  const [data, setData] = useState<PurchasesData>(INITIAL_DATA);
  const [filters, setFilters] = useState<PurchaseFilters>(INITIAL_FILTERS);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPurchases = useCallback(async () => {
    if (!storeId) {
      setData(INITIAL_DATA);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getPurchasesData(storeId, filters);
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "PURCHASES_LOAD_FAILED"
      );
    } finally {
      setIsLoading(false);
    }
  }, [storeId, filters]);

  useEffect(() => {
    void fetchPurchases();
  }, [fetchPurchases]);

  const updateFilters = useCallback(
    (newFilters: Partial<PurchaseFilters>) => {
      setFilters((current) => ({
        ...current,
        ...newFilters,
      }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  return {
    purchases: data.purchases,
    totalPurchases: data.totalPurchases,
    cashPurchases: data.cashPurchases,
    creditPurchases: data.creditPurchases,
    filters,
    isLoading,
    error,
    setFilters: updateFilters,
    resetFilters,
    refresh: fetchPurchases,
  };
}
