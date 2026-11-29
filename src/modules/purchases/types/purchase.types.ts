
import type { Product } from "@/src/modules/products";

export type PurchaseModality = "cash" | "credit";

export type PurchaseStatus =
  | "pending"
  | "paid"
  | "overdue"
  | "cancelled";

export type CreditModality = "end_of_month" | "installments";

export interface PurchaseCustomer {
  full_name: string;
  document_number: string;
}

export interface PurchaseItem {
  product: Product;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Purchase {
  id: string;
  customer_id: string;
  purchase_date: string;
  modality: PurchaseModality;
  financing_months: number | null;
  total: number;
  expected_payment_date: string | null;
  status: PurchaseStatus;
  credit_modality: CreditModality | null;
  created_at: string;
  updated_at: string;
  customer?: PurchaseCustomer;
}

export interface PurchaseDetail {
  id: string;
  purchase_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number | null;
}

export interface CreatePurchaseDTO {
  customer_id: string;
  purchase_date: string;
  modality: PurchaseModality;
  financing_months?: number | null;
  total: number;
  expected_payment_date?: string | null;
  status?: PurchaseStatus;
  credit_modality?: CreditModality | null;
  items: {
    product_id: string;
    quantity: number;
  }[];
}

export interface PurchaseFilters {
  search: string;
  modality: "all" | PurchaseModality;
  status: "all" | PurchaseStatus;
}

export interface PurchasesData {
  purchases: Purchase[];
  totalPurchases: number;
  cashPurchases: number;
  creditPurchases: number;
}

export interface PurchaseInstallment {
  id: string;
  purchase_id: string;
  installment_number: number;
  initial_balance: number;
  amortization: number;
  installment_amount: number;
  interest: number;
  due_date: string;
  ending_balance: number;
  created_at: string;
}

export interface PurchaseProductDetail extends PurchaseDetail {
  product: Product;
}

export interface PurchaseWithDetails extends Purchase {
  customer: PurchaseCustomer & {
    phone?: string | null;
    email?: string | null;
    address?: string | null;
  };
  items: PurchaseProductDetail[];
  installments: PurchaseInstallment[];
}
