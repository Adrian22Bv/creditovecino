export interface StoreListItem {
  id: string;
  ownerUserId: string;
  name: string;
  type: string;
  ruc: string;
  isActive: boolean;
  administratorName: string;
  customerCount: number;
  createdAt: string;
}

export interface StoreStats {
  activeStores: number;
  inactiveStores: number;
  totalCustomers: number;
}

export interface StoresData {
  stores: StoreListItem[];
  stats: StoreStats;
}