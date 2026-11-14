
"use client";

import { useCallback, useEffect, useState } from "react";
import { getStoresData } from "../services/storeService";
import type { StoresData } from "../types/store.types";

export function useStores() {
  const [data, setData] = useState<StoresData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshStores = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await getStoresData();
      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "STORES_LOAD_ERROR"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadStores() {
      try {
        setIsLoading(true);
        setError(null);

        const result = await getStoresData();

        if (isMounted) setData(result);
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "STORES_LOAD_ERROR"
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadStores();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    data,
    isLoading,
    error,
    refreshStores,
  };
}
