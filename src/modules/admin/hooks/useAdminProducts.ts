"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  CreateProductDTO,
  Product,
  ProductFilters,
  ProductStats,
  UpdateProductDTO,
} from "@/src/modules/products/types/product.types";

import {
  createProduct,
  updateProduct,
  updateProductStatus,
  deleteProduct,
} from "@/src/modules/products/services/productService";

import {
  getAdminProductsData,
  type AdminProduct,
} from "../services/adminProductService";

const DEFAULT_FILTERS: ProductFilters = {
  search: "",
  category: "all",
  status: "all",
};

const EMPTY_STATS: ProductStats = {
  totalProducts: 0,
  activeProducts: 0,
  inactiveProducts: 0,
};

export function useAdminProducts(storeId: string) {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [stores, setStores] = useState<
    { id: string; name: string }[]
  >([]);

  const [stats, setStats] = useState<ProductStats>(EMPTY_STATS);
  const [filters, setFiltersState] =
    useState<ProductFilters>(DEFAULT_FILTERS);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await getAdminProductsData(filters, storeId);

      setProducts(data.products);
      setCategories(data.categories);
      setStores(data.stores);
      setStats(data.stats);
    } catch (err) {
      console.error("Error loading admin products:", err);
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los productos."
      );
    } finally {
      setIsLoading(false);
    }
  }, [filters, storeId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setFilters = (updates: Partial<ProductFilters>) => {
    setFiltersState((current) => ({
      ...current,
      ...updates,
    }));
  };

  const addProduct = async (product: CreateProductDTO) => {
    setIsSaving(true);

    try {
      await createProduct(product);
      await refresh();
    } finally {
      setIsSaving(false);
    }
  };

  const editProduct = async (
    productId: string,
    updates: UpdateProductDTO
  ) => {
    setIsSaving(true);

    try {
      await updateProduct(productId, updates);
      await refresh();
    } finally {
      setIsSaving(false);
    }
  };

  const changeProductStatus = async (
    productId: string,
    isActive: boolean
  ) => {
    await updateProductStatus(productId, isActive);
    await refresh();
  };

  const removeProduct = async (productId: string) => {
    await deleteProduct(productId);
    await refresh();
  };

  return {
    products,
    categories,
    stores,
    stats,
    filters,
    isLoading,
    isSaving,
    error,
    setFilters,
    refresh,
    addProduct,
    editProduct,
    changeProductStatus,
    deleteProduct: removeProduct,
  };
}