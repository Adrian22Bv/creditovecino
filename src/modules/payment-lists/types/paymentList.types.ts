
export interface PaymentListCustomer {
  id: string;
  full_name: string;
  document_number: string;
  phone: string | null;
  address: string | null;
}
export interface PaymentListPayment {
  amount: number;
  late_fee: number;
  actual_payment_date: string;
  change_amount: number;
}
export interface PaymentList {
  id: string;
  customer_id: string;
  cutoff_date: string;
  payment: PaymentListPayment | null;
  payment_date: string;
  is_active: boolean;
  created_at: string;
  customer: PaymentListCustomer;
  details: PaymentListDetail[];
}

export interface PaymentListDetail {
  id: string;
  payment_list_id: string;
  purchase_id: string;
  installment_id: string | null;
  interest_days: number;
  interest: number;
  capital: number;
  installment_number: number | null;
  installment_amount: number | null;
  due_date: string | null;
}

export interface PaymentListFilters {
  search: string;
  status: "all" | "active" | "inactive";
}

export interface PaymentListsData {
  paymentLists: PaymentList[];
  totalLists: number;
  totalAmount: number;
  totalCapital: number;
  totalInterest: number;
}
