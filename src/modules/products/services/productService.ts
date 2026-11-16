
import { createClient } from "@/src/shared/supabase/client";
import type {
  Product,
  CreateProductDTO,
  UpdateProductDTO,
  ProductFilters,
  ProductsData,
} from "../types/product.types";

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

const DEFAULT_FILTERS: ProductFilters = {
  search: "",
  category: "all",
  status: "all",
};

export async function getProductsData(
  storeId: string,
  filters: ProductFilters = DEFAULT_FILTERS
): Promise<ProductsData> {
  const supabase = createClient();

  // Obtener todos los productos de la tienda para las estadísticas.
  const { data: allRecords, error: allError } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("store_id", storeId)
    .order("created_at", { ascending: false });

  if (allError) throw allError;

  const allProducts = (allRecords ?? []) as unknown as Product[];

  // Aplicar filtros al listado.
  let query = supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("store_id", storeId)
    .order("created_at", { ascending: false });

  if (filters.search.trim()) {
    query = query.ilike("name", `%${filters.search.trim()}%`);
  }

  if (filters.category !== "all") {
    query = query.eq("category", filters.category);
  }

  if (filters.status === "active") {
    query = query.eq("is_active", true);
  } else if (filters.status === "inactive") {
    query = query.eq("is_active", false);
  }

  const { data: productRecords, error: productsError } = await query;

  if (productsError) throw productsError;

  const products = (productRecords ?? []) as unknown as Product[];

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
    stats: {
      totalProducts: allProducts.length,
      activeProducts: allProducts.filter((product) => product.is_active)
        .length,
      inactiveProducts: allProducts.filter((product) => !product.is_active)
        .length,
    },
  };
}

export async function createProduct(
  product: CreateProductDTO
): Promise<Product> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("products")
    .insert(product)
    .select(PRODUCT_SELECT)
    .single();

  if (error) throw error;

  return data as unknown as Product;
}

export async function updateProduct(
  productId: string,
  updates: UpdateProductDTO
): Promise<Product> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("products")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", productId)
    .select(PRODUCT_SELECT)
    .single();

  if (error) throw error;

  return data as unknown as Product;
}

export async function updateProductStatus(
  productId: string,
  isActive: boolean
): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase
    .from("products")
    .update({
      is_active: isActive,
      updated_at: new Date().toISOString(),
    })
    .eq("id", productId);

  if (error) throw error;
}
