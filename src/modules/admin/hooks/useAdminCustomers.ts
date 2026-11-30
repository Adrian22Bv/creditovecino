"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  Customer,
  CustomerFilters,
  CustomerStats,
  CreateCustomerDTO,
  UpdateCustomerDTO,
} from "@/src/modules/customers/types/customer.types";

import {
  createCustomer,
  updateCustomer,
} from "@/src/modules/customers/services/customerService";

import {
  getAdminCustomersData,
  type AdminCustomer,
} from "../services/adminCustomerService";

const INITIAL_FILTERS: CustomerFilters = {
  search: "",
  documentType: "all",
};

const INITIAL_STATS: CustomerStats = {
  totalCustomers: 0,
  totalCreditLimit: 0,
};

export function useAdminCustomers(storeId: string) {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [stores, setStores] = useState<{ id: string; name: string }[]>([]);
  const [stats, setStats] = useState<CustomerStats>(INITIAL_STATS);
  const [filters, setFiltersState] =
    useState<CustomerFilters>(INITIAL_FILTERS);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await getAdminCustomersData(storeId, filters);

      setCustomers(data.customers);
      setStores(data.stores);
      setStats(data.stats);
    } catch (err) {
      console.error("Error loading admin customers:", err);
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los clientes."
      );
    } finally {
      setIsLoading(false);
    }
  }, [storeId, filters]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setFilters = (updates: Partial<CustomerFilters>) => {
    setFiltersState((current) => ({
      ...current,
      ...updates,
    }));
  };

  const resetFilters = () => {
    setFiltersState(INITIAL_FILTERS);
  };

  const addCustomer = async (customer: CreateCustomerDTO) => {
    setIsSaving(true);

    try {
      await createCustomer(customer);
      await refresh();
    } finally {
      setIsSaving(false);
    }
  };

  const editCustomer = async (
    customerId: string,
    updates: UpdateCustomerDTO
  ) => {
    setIsSaving(true);

    try {
      await updateCustomer(customerId, updates);
      await refresh();
    } finally {
      setIsSaving(false);
    }
  };

  return {
    customers,
    stores,
    stats,
    filters,
    isLoading,
    isSaving,
    error,
    setFilters,
    resetFilters,
    refresh,
    addCustomer,
    editCustomer,
  };
}