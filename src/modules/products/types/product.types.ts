
export type PurchaseMode = "cash" | "credit" | "both";

export interface Product {
  id: string;
  store_id: string;
  name: string;
  description: string | null;
  category: string | null;
  supplier: string | null;
  brand: string | null;
  unit: string | null;
  image_url: string | null;
  list_price: number;
  cash_price: number;
  purchase_mode: PurchaseMode;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateProductDTO {
  store_id: string;
  name: string;
  description?: string | null;
  category?: string | null;
  supplier?: string | null;
  brand?: string | null;
  unit?: string | null;
  image_url?: string | null;
  list_price: number;
  cash_price: number;
  purchase_mode: PurchaseMode;
}

export type UpdateProductDTO = Partial<
  Omit<CreateProductDTO, "store_id">
>;

export interface ProductFilters {
  search: string;
  category: string;
  status: "all" | "active" | "inactive";
}

export interface ProductStats {
  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
}

export interface ProductsData {
  products: Product[];
  categories: string[];
  stats: ProductStats;
}
