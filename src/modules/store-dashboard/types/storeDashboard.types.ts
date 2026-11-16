export interface StoreDashboardStats {
  customers: number;
  purchases: number;
  credits: number;
  pending: number;
}

export interface StoreRecentOperation {
  id: string;
  purchaseDate: string;
  customerName: string;
  amount: number;
  modality: string;
  status: string;
}

export interface StoreDashboardData {
  stats: StoreDashboardStats;
  recentOperations: StoreRecentOperation[];
}