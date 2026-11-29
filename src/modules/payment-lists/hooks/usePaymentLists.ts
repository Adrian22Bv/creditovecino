
"use client";

import { useCallback, useEffect, useState } from "react";
import { getPaymentListsData } from "../services/paymentListService";
import type {
  PaymentList,
  PaymentListFilters,
} from "../types/paymentList.types";

export function usePaymentLists(storeId: string) {
  const [paymentLists, setPaymentLists] = useState<PaymentList[]>([]);
  const [filters, setFilters] = useState<PaymentListFilters>({
    search: "",
    status: "all",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadPaymentLists = useCallback(async () => {
    if (!storeId) {
      setPaymentLists([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(false);

      const data = await getPaymentListsData(storeId);
      setPaymentLists(data.paymentLists);
    } catch (error) {
      console.error("Error loading payment lists:", error);
      setError(true);
    } finally {
      setIsLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    void loadPaymentLists();
  }, [loadPaymentLists]);

  const filteredPaymentLists = paymentLists.filter((list) => {
    const search = filters.search.trim().toLowerCase();

    const matchesSearch =
      !search ||
      list.customer.full_name.toLowerCase().includes(search) ||
      list.customer.document_number.toLowerCase().includes(search);

    const matchesStatus =
      filters.status === "all" ||
      (filters.status === "active" && list.is_active) ||
      (filters.status === "inactive" && !list.is_active);

    return matchesSearch && matchesStatus;
  });

  const totalCapital = paymentLists.reduce(
    (total, list) =>
      total +
      list.details.reduce((sum, detail) => sum + detail.capital, 0),
    0
  );

  const totalInterest = paymentLists.reduce(
    (total, list) =>
      total +
      list.details.reduce((sum, detail) => sum + detail.interest, 0),
    0
  );
  const totalLateFee = paymentLists.reduce(
    (total, list) => total + (list.payment?.late_fee ?? 0),
    0
  );
  const totalAmount = paymentLists.reduce((total, list) => {
      const baseAmount = list.details.reduce(
        (sum, detail) => sum + detail.capital + detail.interest,
        0
      );

      return total + (list.payment?.amount ?? baseAmount);
}, 0);

  const resetFilters = () => {
    setFilters({
      search: "",
      status: "all",
    });
  };

  return {
    paymentLists: filteredPaymentLists,
    totalLists: paymentLists.length,
    totalCapital,
    totalInterest,
    totalLateFee,
    totalAmount,
    filters,
    isLoading,
    error,
    setFilters,
    resetFilters,
    refresh: loadPaymentLists,
  };
}
