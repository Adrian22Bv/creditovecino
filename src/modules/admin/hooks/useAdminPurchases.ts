"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  PurchaseFilters,
} from "@/src/modules/purchases/types/purchase.types";

import {
  getAdminPurchasesData,
  type AdminPurchase,
} from "../services/adminPurchaseService";

const INITIAL_FILTERS: PurchaseFilters = {
  search: "",
  modality: "all",
  status: "all",
};

export function useAdminPurchases(storeId: string) {
  const [purchases, setPurchases] = useState<AdminPurchase[]>([]);
  const [stores, setStores] = useState<{ id: string; name: string }[]>([]);

  const [totalPurchases, setTotalPurchases] = useState(0);
  const [cashPurchases, setCashPurchases] = useState(0);
  const [creditPurchases, setCreditPurchases] = useState(0);

  const [filters, setFiltersState] =
    useState<PurchaseFilters>(INITIAL_FILTERS);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await getAdminPurchasesData(filters, storeId);

      setPurchases(data.purchases);
      setStores(data.stores);
      setTotalPurchases(data.totalPurchases);
      setCashPurchases(data.cashPurchases);
      setCreditPurchases(data.creditPurchases);
    } catch (err) {
      console.error("Error loading admin purchases:", err);

      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar las compras."
      );
    } finally {
      setIsLoading(false);
    }
  }, [filters, storeId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setFilters = (updates: Partial<PurchaseFilters>) => {
    setFiltersState((current) => ({
      ...current,
      ...updates,
    }));
  };

  const resetFilters = () => {
    setFiltersState(INITIAL_FILTERS);
  };

  return {
    purchases,
    stores,
    totalPurchases,
    cashPurchases,
    creditPurchases,
    filters,
    isLoading,
    error,
    setFilters,
    resetFilters,
    refresh,
  };
}
