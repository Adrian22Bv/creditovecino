"use client";

import { useEffect, useState } from "react";
import { getStoreDashboardData } from "../services/storeDashboardService";
import type { StoreDashboardData } from "../types/storeDashboard.types";

export function useStoreDashboard() {
  const [data, setData] = useState<StoreDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setIsLoading(true);
        setError(null);

        const result = await getStoreDashboardData();

        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error ? err.message : "DASHBOARD_LOAD_ERROR",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  return { data, isLoading, error };
}