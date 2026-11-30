
export type CustomerCurrency = "PEN" | "USD";
export type CustomerRateType = "TEA" | "TNA";
export type CustomerGraceType = "none" | "total" | "partial";

export interface Customer {
  id: string;
  store_id: string;
  user_id: string | null;

  // Datos personales
  full_name: string;
  document_type: string;
  document_number: string;
  phone: string | null;
  email: string | null;
  address: string | null;

  // Condiciones financieras
  credit_limit: number;
  currency: CustomerCurrency;
  rate_type: CustomerRateType;
  rate_value: number;
  capitalization_days: number;
  grace_days: number;
  grace_type: CustomerGraceType;
  daily_late_rate: number;
  max_financing_months: number;

  // Fechas de crédito
  cutoff_day: number;
  days_after_cutoff: number;
  payment_day_of_month: number;

  created_at: string;
  updated_at: string;
}

export interface CreateCustomerDTO {
  store_id: string;

  // Datos personales
  full_name: string;
  document_type: string;
  document_number: string;
  phone?: string | null;
  email: string;
  address?: string | null;

  // Condiciones financieras
  credit_limit: number;
  currency: CustomerCurrency;
  rate_type: CustomerRateType;
  rate_value: number;
  capitalization_days: number;
  grace_days: number;
  grace_type: CustomerGraceType;
  daily_late_rate: number;
  max_financing_months: number;

  // Fechas de crédito
  cutoff_day: number;
  days_after_cutoff: number;
  payment_day_of_month: number;

  // Credenciales de acceso
  temporary_password: string;
  require_password_change: boolean;
}

export type UpdateCustomerDTO = Partial<
  Omit<CreateCustomerDTO, "store_id" | "temporary_password" | "require_password_change">
>;

export interface CustomerFilters {
  search: string;
  documentType: string;
}

export interface CustomerStats {
  totalCustomers: number;
  totalCreditLimit: number;
}

export interface CustomersData {
  customers: Customer[];
  stats: CustomerStats;
}
