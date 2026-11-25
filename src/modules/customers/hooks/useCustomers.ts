
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getCustomersData,
  createCustomer,
  updateCustomer,
} from "../services/customerService";

import type {
  Customer,
  CreateCustomerDTO,
  UpdateCustomerDTO,
  CustomerFilters,
  CustomerStats,
} from "../types/customer.types";

const INITIAL_FILTERS: CustomerFilters = {
  search: "",
  documentType: "all",
};

const INITIAL_STATS: CustomerStats = {
  totalCustomers: 0,
  totalCreditLimit: 0,
};

export function useCustomers(storeId: string) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stats, setStats] = useState<CustomerStats>(INITIAL_STATS);
  const [filters, setFilters] = useState<CustomerFilters>(INITIAL_FILTERS);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomers = useCallback(async () => {
    if (!storeId) {
      setCustomers([]);
      setStats(INITIAL_STATS);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getCustomersData(storeId, filters);

      setCustomers(result.customers);
      setStats(result.stats);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "CUSTOMERS_LOAD_FAILED"
      );
    } finally {
      setIsLoading(false);
    }
  }, [storeId, filters]);

  useEffect(() => {
    void fetchCustomers();
  }, [fetchCustomers]);

  const updateFilters = useCallback(
    (newFilters: Partial<CustomerFilters>) => {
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

  const addCustomer = useCallback(
    async (customer: CreateCustomerDTO) => {
      setIsSaving(true);
      setError(null);

      try {
        await createCustomer(customer);
        await fetchCustomers();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "CUSTOMER_CREATE_FAILED"
        );
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [fetchCustomers]
  );

  const editCustomer = useCallback(
    async (customerId: string, updates: UpdateCustomerDTO) => {
      setIsSaving(true);
      setError(null);

      try {
        await updateCustomer(customerId, updates);
        await fetchCustomers();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "CUSTOMER_UPDATE_FAILED"
        );
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [fetchCustomers]
  );

  return {
    customers,
    stats,
    filters,
    isLoading,
    isSaving,
    error,
    setFilters: updateFilters,
    resetFilters,
    refresh: fetchCustomers,
    addCustomer,
    editCustomer,
  };
}
