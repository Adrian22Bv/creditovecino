import { createClient } from "@/src/shared/supabase/client";
import type {
  Product,
  ProductFilters,
  ProductStats,
} from "@/src/modules/products/types/product.types";

const PRODUCT_SELECT = `
  id,
  store_id,
  name,
  description,
  category,
  supplier,
  brand,
  unit,
  image_url,
  list_price,
  cash_price,
  purchase_mode,
  is_active,
  created_at,
  updated_at
`;

export interface AdminProduct extends Product {
  store_name: string;
}

export interface AdminProductsData {
  products: AdminProduct[];
  categories: string[];
  stores: { id: string; name: string }[];
  stats: ProductStats;
}

export async function getAdminProductsData(
  filters: ProductFilters,
  storeId: string
): Promise<AdminProductsData> {
  const supabase = createClient();

  const [productsResult, storesResult] = await Promise.all([
    supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .order("created_at", { ascending: false }),

    supabase
      .from("stores")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  if (productsResult.error) throw productsResult.error;
  if (storesResult.error) throw storesResult.error;

  const stores = storesResult.data ?? [];
  const storeMap = new Map(
    stores.map((store) => [store.id, store.name])
  );

  const allProducts = (productsResult.data ?? []) as unknown as Product[];

  let filteredProducts = allProducts;

  if (storeId !== "all") {
    filteredProducts = filteredProducts.filter(
      (product) => product.store_id === storeId
    );
  }

  if (filters.search.trim()) {
    const search = filters.search.trim().toLowerCase();

    filteredProducts = filteredProducts.filter((product) =>
      product.name.toLowerCase().includes(search)
    );
  }

  if (filters.category !== "all") {
    filteredProducts = filteredProducts.filter(
      (product) => product.category === filters.category
    );
  }

  if (filters.status === "active") {
    filteredProducts = filteredProducts.filter(
      (product) => product.is_active
    );
  } else if (filters.status === "inactive") {
    filteredProducts = filteredProducts.filter(
      (product) => !product.is_active
    );
  }

  const products: AdminProduct[] = filteredProducts.map((product) => ({
    ...product,
    store_name: storeMap.get(product.store_id) ?? "Tienda desconocida",
  }));

  const categories = [
    ...new Set(
      allProducts
        .map((product) => product.category)
        .filter((category): category is string => Boolean(category?.trim()))
    ),
  ].sort((a, b) => a.localeCompare(b));

  return {
    products,
    categories,
    stores,
    stats: {
      totalProducts: filteredProducts.length,
      activeProducts: filteredProducts.filter((p) => p.is_active).length,
      inactiveProducts: filteredProducts.filter((p) => !p.is_active).length,
    },
  };
}