import { createClient } from "@/src/shared/supabase/client";

export interface AdminAccount {
  customerId: string;
  customerName: string;
  documentNumber: string;
  storeId: string;
  storeName: string;
  totalPurchases: number;
  totalPayments: number;
  totalInterest: number;
  totalLateFees: number;
  outstandingBalance: number;
}

export interface AdminReportsData {
  accounts: AdminAccount[];
  stores: { id: string; name: string }[];
  totalPurchases: number;
  totalPayments: number;
  totalInterest: number;
  totalLateFees: number;
  outstandingBalance: number;
}

export async function getAdminReportsData(
  storeId: string,
  search: string
): Promise<AdminReportsData> {
  const supabase = createClient();

  const [customersResult, storesResult] = await Promise.all([
    supabase
      .from("customers")
      .select("id, full_name, document_number, store_id")
      .order("full_name"),

    supabase
      .from("stores")
      .select("id, name")
      .order("name"),
  ]);

  if (customersResult.error) throw customersResult.error;
  if (storesResult.error) throw storesResult.error;

  const customers = customersResult.data ?? [];
  const stores = storesResult.data ?? [];
  const storeMap = new Map(stores.map((store) => [store.id, store.name]));

  const selectedCustomers =
    storeId === "all"
      ? customers
      : customers.filter((customer) => customer.store_id === storeId);

  const customerIds = selectedCustomers.map((customer) => customer.id);

  if (customerIds.length === 0) {
    return {
      accounts: [],
      stores,
      totalPurchases: 0,
      totalPayments: 0,
      totalInterest: 0,
      totalLateFees: 0,
      outstandingBalance: 0,
    };
  }

  const { data: purchases, error: purchasesError } = await supabase
    .from("purchases")
    .select("id, customer_id, total")
    .in("customer_id", customerIds)
    .eq("modality", "credit");

  if (purchasesError) throw purchasesError;

  const purchaseRecords = purchases ?? [];
  const purchaseIds = purchaseRecords.map((purchase) => purchase.id);

  const purchaseTotalByCustomer = new Map<string, number>();

  for (const purchase of purchaseRecords) {
    purchaseTotalByCustomer.set(
      purchase.customer_id,
      (purchaseTotalByCustomer.get(purchase.customer_id) ?? 0) +
        Number(purchase.total ?? 0)
    );
  }

  let totalPaymentsByCustomer = new Map<string, number>();
  let interestByCustomer = new Map<string, number>();
  let lateFeesByCustomer = new Map<string, number>();

  if (purchaseIds.length > 0) {
    const { data: details, error: detailsError } = await supabase
      .from("payment_list_details")
      .select("id, payment_list_id, purchase_id, interest")
      .in("purchase_id", purchaseIds);

    if (detailsError) throw detailsError;

    const detailRecords = details ?? [];
    const detailIds = detailRecords.map((detail) => detail.id);
    const listIds = [...new Set(detailRecords.map((detail) => detail.payment_list_id))];

    for (const detail of detailRecords) {
      const purchase = purchaseRecords.find((item) => item.id === detail.purchase_id);
      if (!purchase) continue;

      interestByCustomer.set(
        purchase.customer_id,
        (interestByCustomer.get(purchase.customer_id) ?? 0) +
          Number(detail.interest ?? 0)
      );
    }

    if (listIds.length > 0) {
      const { data: lists, error: listsError } = await supabase
        .from("payment_lists")
        .select("id, customer_id")
        .in("id", listIds);

      if (listsError) throw listsError;

      const listCustomerMap = new Map(
        (lists ?? []).map((list) => [list.id, list.customer_id])
      );

      const { data: payments, error: paymentsError } = await supabase
        .from("payments")
        .select("id, payment_list_id, amount, late_fee")
        .in("payment_list_id", listIds);

      if (paymentsError) throw paymentsError;

      for (const payment of payments ?? []) {
        const customerId = listCustomerMap.get(payment.payment_list_id);
        if (!customerId) continue;

        totalPaymentsByCustomer.set(
          customerId,
          (totalPaymentsByCustomer.get(customerId) ?? 0) +
            Number(payment.amount ?? 0)
        );

        lateFeesByCustomer.set(
          customerId,
          (lateFeesByCustomer.get(customerId) ?? 0) +
            Number(payment.late_fee ?? 0)
        );
      }
    }
  }

  const accounts: AdminAccount[] = selectedCustomers.map((customer) => {
    const totalPurchases = purchaseTotalByCustomer.get(customer.id) ?? 0;
    const totalPayments = totalPaymentsByCustomer.get(customer.id) ?? 0;
    const totalInterest = interestByCustomer.get(customer.id) ?? 0;
    const totalLateFees = lateFeesByCustomer.get(customer.id) ?? 0;

    return {
      customerId: customer.id,
      customerName: customer.full_name,
      documentNumber: customer.document_number,
      storeId: customer.store_id,
      storeName: storeMap.get(customer.store_id) ?? "Tienda desconocida",
      totalPurchases,
      totalPayments,
      totalInterest,
      totalLateFees,
      outstandingBalance:
        totalPurchases + totalInterest + totalLateFees - totalPayments,
    };
  });

  const normalizedSearch = search.trim().toLowerCase();

  const filteredAccounts = accounts.filter((account) =>
    account.customerName.toLowerCase().includes(normalizedSearch) ||
    account.documentNumber.includes(normalizedSearch)
  );

  const sum = (key: keyof AdminAccount) =>
    filteredAccounts.reduce(
      (total, account) => total + (Number(account[key]) || 0),
      0
    );

  return {
    accounts: filteredAccounts,
    stores,
    totalPurchases: sum("totalPurchases"),
    totalPayments: sum("totalPayments"),
    totalInterest: sum("totalInterest"),
    totalLateFees: sum("totalLateFees"),
    outstandingBalance: sum("outstandingBalance"),
  };
}
