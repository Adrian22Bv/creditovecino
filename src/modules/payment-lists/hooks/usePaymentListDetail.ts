
"use client";

import { useCallback, useEffect, useState } from "react";
import { getPaymentListById } from "../services/paymentListService";
import type { PaymentList } from "../types/paymentList.types";

export function usePaymentListDetail(
  paymentListId: string,
  storeId: string
) {
  const [paymentList, setPaymentList] = useState<PaymentList | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadPaymentList = useCallback(async () => {
    if (!paymentListId || !storeId) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(false);

      const data = await getPaymentListById(paymentListId, storeId);
      setPaymentList(data);
    } catch (err) {
      console.error("Error loading payment list detail:", err);
      setError(true);
      setPaymentList(null);
    } finally {
      setIsLoading(false);
    }
  }, [paymentListId, storeId]);

  useEffect(() => {
    void loadPaymentList();
  }, [loadPaymentList]);

  return {
    paymentList,
    isLoading,
    error,
    refresh: loadPaymentList,
  };
}
