import { createClient } from "@/src/shared/supabase/client";

export interface AdminPaymentList {
  id: string;
  customer_id: string;
  cutoff_date: string;
  payment_date: string;
  is_active: boolean;
  created_at: string;
  customer: {
    id: string;
    full_name: string;
    document_number: string;
    phone: string | null;
    address: string | null;
  };
  store_id: string;
  store_name: string;
  payment: {
    amount: number;
    late_fee: number;
    actual_payment_date: string;
    change_amount: number;
  } | null;
}

export interface AdminPaymentsData {
  paymentLists: AdminPaymentList[];
  stores: { id: string; name: string }[];
  totalLists: number;
  totalCollected: number;
  totalPending: number;
}

export type AdminPaymentStatus = "all" | "paid" | "pending" | "inactive";

export interface AdminPaymentFilters {
  search: string;
  status: AdminPaymentStatus;
}

export async function getAdminPaymentsData(
  filters: AdminPaymentFilters,
  storeId: string
): Promise<AdminPaymentsData> {
  const supabase = createClient();

  const [listsResult, storesResult] = await Promise.all([
    supabase
      .from("payment_lists")
      .select(`
        id,
        customer_id,
        cutoff_date,
        payment_date,
        is_active,
        created_at,
        customer:customers!inner(
          id,
          full_name,
          document_number,
          phone,
          address,
          store_id
        )
      `)
      .order("payment_date", { ascending: true }),

    supabase
      .from("stores")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  if (listsResult.error) throw listsResult.error;
  if (storesResult.error) throw storesResult.error;

  const stores = storesResult.data ?? [];
  const storeMap = new Map(stores.map((store) => [store.id, store.name]));

  type ListRecord = {
    id: string;
    customer_id: string;
    cutoff_date: string;
    payment_date: string;
    is_active: boolean;
    created_at: string;
    customer: {
      id: string;
      full_name: string;
      document_number: string;
      phone: string | null;
      address: string | null;
      store_id: string;
    } | {
      id: string;
      full_name: string;
      document_number: string;
      phone: string | null;
      address: string | null;
      store_id: string;
    }[];
  };

  const records = (listsResult.data ?? []) as unknown as ListRecord[];
  const listIds = records.map((list) => list.id);

  let paymentRecords: {
    payment_list_id: string;
    amount: number;
    late_fee: number;
    actual_payment_date: string;
    change_amount: number;
  }[] = [];

  if (listIds.length > 0) {
    const { data, error } = await supabase
      .from("payments")
      .select("payment_list_id, amount, late_fee, actual_payment_date, change_amount")
      .in("payment_list_id", listIds);

    if (error) throw error;

    paymentRecords = (data ?? []).map((payment) => ({
      payment_list_id: payment.payment_list_id,
      amount: Number(payment.amount),
      late_fee: Number(payment.late_fee),
      actual_payment_date: payment.actual_payment_date,
      change_amount: Number(payment.change_amount),
    }));
  }

  const paymentMap = new Map(
    paymentRecords.map((payment) => [payment.payment_list_id, {
      amount: payment.amount,
      late_fee: payment.late_fee,
      actual_payment_date: payment.actual_payment_date,
      change_amount: payment.change_amount,
    }])
  );

  let paymentLists: AdminPaymentList[] = records.map((record) => {
    const customer = Array.isArray(record.customer)
      ? record.customer[0]
      : record.customer;

    return {
      id: record.id,
      customer_id: record.customer_id,
      cutoff_date: record.cutoff_date,
      payment_date: record.payment_date,
      is_active: record.is_active,
      created_at: record.created_at,
      customer: {
        id: customer.id,
        full_name: customer.full_name,
        document_number: customer.document_number,
        phone: customer.phone,
        address: customer.address,
      },
      store_id: customer.store_id,
      store_name: storeMap.get(customer.store_id) ?? "Tienda desconocida",
      payment: paymentMap.get(record.id) ?? null,
    };
  });

  if (storeId !== "all") {
    paymentLists = paymentLists.filter((list) => list.store_id === storeId);
  }

  if (filters.search.trim()) {
    const search = filters.search.trim().toLowerCase();

    paymentLists = paymentLists.filter((list) =>
      list.customer.full_name.toLowerCase().includes(search) ||
      list.customer.document_number.includes(search)
    );
  }

  if (filters.status !== "all") {
    paymentLists = paymentLists.filter((list) => {
      if (filters.status === "paid") return list.payment !== null;
      if (filters.status === "pending") return list.payment === null && list.is_active;
      return list.payment === null && !list.is_active;
    });
  }

  const totalCollected = paymentLists.reduce(
    (sum, list) => sum + (list.payment?.amount ?? 0),
    0
  );

  const totalPending = paymentLists.reduce(
    (sum, list) => sum + (list.payment ? 0 : 1),
    0
  );

  return {
    paymentLists,
    stores,
    totalLists: paymentLists.length,
    totalCollected,
    totalPending,
  };
}
