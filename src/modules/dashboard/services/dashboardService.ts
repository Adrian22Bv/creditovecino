import { createClient } from "@/src/shared/supabase/client";
import type { DashboardData, RecentOperation } from "../types/dashboard.types";

export async function getDashboardData(): Promise<DashboardData> {
  const supabase = createClient();

  const [
    storesResult,
    customersResult,
    creditsResult,
    pendingResult,
    operationsResult,
  ] = await Promise.all([
    // Active stores
    supabase
      .from("stores")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true),

    // Total customers
    supabase
      .from("customers")
      .select("*", { count: "exact", head: true }),

    // Credit purchases
    supabase
      .from("purchases")
      .select("*", { count: "exact", head: true })
      .eq("modality", "credit"),

    // Pending amount from active payment lists
    supabase
      .from("payment_list_details")
      .select("capital, interest, payment_lists!inner(is_active)")
      .eq("payment_lists.is_active", true),

    // Latest purchases
    supabase
      .from("purchases")
      .select(`
        id,
        purchase_date,
        total,
        status,
        customers!inner (
          full_name,
          stores!inner (
            name
          )
        )
      `)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const results = [
    storesResult,
    customersResult,
    creditsResult,
    pendingResult,
    operationsResult,
  ];

  const failedResult = results.find((result) => result.error);

  if (failedResult?.error) {
    throw new Error(failedResult.error.message);
  }

  const pending = (pendingResult.data ?? []).reduce(
    (total, item) =>
      total + Number(item.capital ?? 0) + Number(item.interest ?? 0),
    0,
  );

  const recentOperations: RecentOperation[] = (
    operationsResult.data ?? []
  ).map((purchase: any) => ({
    id: purchase.id,
    purchaseDate: purchase.purchase_date,
    storeName: purchase.customers.stores.name,
    customerName: purchase.customers.full_name,
    amount: Number(purchase.total),
    status: purchase.status,
  }));

  return {
    stats: {
      activeStores: storesResult.count ?? 0,
      customers: customersResult.count ?? 0,
      credits: creditsResult.count ?? 0,
      pending,
    },
    recentOperations,
  };
}
