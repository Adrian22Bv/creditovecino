
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getProductsData,
  createProduct,
  updateProduct,
  updateProductStatus,
  deleteProduct as deleteProductService,
} from "../services/productService";

import type {
  Product,
  CreateProductDTO,
  UpdateProductDTO,
  ProductFilters,
  ProductStats,
} from "../types/product.types";

const INITIAL_FILTERS: ProductFilters = {
  search: "",
  category: "all",
  status: "all",
};

const INITIAL_STATS: ProductStats = {
  totalProducts: 0,
  activeProducts: 0,
  inactiveProducts: 0,
};

export function useProducts(storeId: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [stats, setStats] = useState<ProductStats>(INITIAL_STATS);
  const [filters, setFilters] = useState<ProductFilters>(INITIAL_FILTERS);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    if (!storeId) {
      setProducts([]);
      setCategories([]);
      setStats(INITIAL_STATS);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getProductsData(storeId, filters);

      setProducts(result.products);
      setCategories(result.categories);
      setStats(result.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "PRODUCTS_LOAD_FAILED");
    } finally {
      setIsLoading(false);
    }
  }, [storeId, filters]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  const updateFilters = useCallback(
    (newFilters: Partial<ProductFilters>) => {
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

  const addProduct = useCallback(
    async (product: CreateProductDTO) => {
      setIsSaving(true);
      setError(null);

      try {
        await createProduct(product);
        await fetchProducts();
      } catch (err) {
        setError(err instanceof Error ? err.message : "PRODUCT_CREATE_FAILED");
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [fetchProducts]
  );

  const editProduct = useCallback(
    async (productId: string, updates: UpdateProductDTO) => {
      setIsSaving(true);
      setError(null);

      try {
        await updateProduct(productId, updates);
        await fetchProducts();
      } catch (err) {
        setError(err instanceof Error ? err.message : "PRODUCT_UPDATE_FAILED");
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [fetchProducts]
  );

  const changeProductStatus = useCallback(
    async (productId: string, isActive: boolean) => {
      setError(null);

      try {
        await updateProductStatus(productId, isActive);
        await fetchProducts();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "PRODUCT_STATUS_UPDATE_FAILED"
        );
        throw err;
      }
    },
    [fetchProducts]
  );

  const removeProduct = useCallback(
    async (productId: string) => {
      setIsSaving(true);
      setError(null);

      try {
        await deleteProductService(productId);
        await fetchProducts();
      } catch (err) {
        setError(err instanceof Error ? err.message : "PRODUCT_DELETE_FAILED");
        throw err;
      } finally {
        setIsSaving(false);
      }
    },
    [fetchProducts]
  );

  return {
    products,
    categories,
    stats,
    filters,
    isLoading,
    isSaving,
    error,
    setFilters: updateFilters,
    resetFilters,
    refresh: fetchProducts,
    addProduct,
    editProduct,
    changeProductStatus,
    deleteProduct: removeProduct,
  };
}
