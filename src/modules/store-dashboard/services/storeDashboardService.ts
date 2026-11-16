import { createClient } from "@/src/shared/supabase/client";
import type {
  StoreDashboardData,
  StoreRecentOperation,
} from "../types/storeDashboard.types";
import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";

export async function getStoreDashboardData(): Promise<StoreDashboardData> {
  const supabase = createClient();

  const store = await getCurrentUserStore();

  const [
    customersResult,
    purchasesResult,
    creditsResult,
    recentPurchasesResult,
    paymentListsResult,
  ] = await Promise.all([
    supabase
      .from("customers")
      .select("id", { count: "exact", head: true })
      .eq("store_id", store.id),

    supabase
      .from("purchases")
      .select("id, customers!inner(store_id)", { count: "exact", head: true })
      .eq("customers.store_id", store.id),

    supabase
      .from("purchases")
      .select("id, customers!inner(store_id)", { count: "exact", head: true })
      .eq("modality", "credit")
      .eq("customers.store_id", store.id),

    supabase
      .from("purchases")
      .select(`
        id,
        purchase_date,
        total,
        modality,
        status,
        customers!inner (
          full_name,
          store_id
        )
      `)
      .eq("customers.store_id", store.id)
      .order("created_at", { ascending: false })
      .limit(5),

    supabase
      .from("payment_lists")
      .select(`
        id,
        payment_list_details (
          capital,
          interest
        ),
        payments (
          amount
        )
      `)
      .eq("is_active", true),
  ]);

  const results = [
    customersResult,
    purchasesResult,
    creditsResult,
    recentPurchasesResult,
    paymentListsResult,
  ];

  const failedResult = results.find((result) => result.error);

  if (failedResult?.error) {
    throw new Error(failedResult.error.message);
  }

  const pending = (paymentListsResult.data ?? []).reduce(
    (total, paymentList) => {
      const totalDue = (paymentList.payment_list_details ?? []).reduce(
        (sum, detail) =>
          sum + Number(detail.capital ?? 0) + Number(detail.interest ?? 0),
        0,
      );

      const totalPaid = (paymentList.payments ?? []).reduce(
        (sum, payment) => sum + Number(payment.amount ?? 0),
        0,
      );

      return total + Math.max(totalDue - totalPaid, 0);
    },
    0,
  );

const recentOperations: StoreRecentOperation[] = (
  recentPurchasesResult.data ?? []
    ).map((purchase) => ({
      id: purchase.id,
      purchaseDate: purchase.purchase_date,
      customerName: purchase.customers[0]?.full_name ?? "Cliente",
      amount: Number(purchase.total),
      modality: purchase.modality,
      status: purchase.status,
    }));

  return {
    stats: {
      customers: customersResult.count ?? 0,
      purchases: purchasesResult.count ?? 0,
      credits: creditsResult.count ?? 0,
      pending,
    },
    recentOperations,
  };
}