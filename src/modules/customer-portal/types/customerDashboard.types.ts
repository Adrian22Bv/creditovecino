export interface CustomerDashboardStats {
  totalPurchases: number;
  cashPurchases: number;
  creditPurchases: number;
  totalFinanced: number;
  totalPaid: number;
  totalOutstanding: number;
  overduePurchases: number;
}

export interface CustomerRecentPurchase {
  id: string;
  purchase_date: string;
  modality: "cash" | "credit";
  total: number;
  status: "pending" | "paid" | "overdue" | "cancelled";
  expected_payment_date: string | null;
}

export interface CustomerDashboardData {
  stats: CustomerDashboardStats;
  recentPurchases: CustomerRecentPurchase[];
}
