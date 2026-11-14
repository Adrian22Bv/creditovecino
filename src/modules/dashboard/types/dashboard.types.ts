export interface DashboardStatsData {
  activeStores: number;
  customers: number;
  credits: number;
  pending: number;
}

export interface RecentOperation {
  id: string;
  purchaseDate: string;
  storeName: string;
  customerName: string;
  amount: number;
  status: string;
}

export interface DashboardData {
  stats: DashboardStatsData;
  recentOperations: RecentOperation[];
}
