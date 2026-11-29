
import { createClient } from "@/src/shared/supabase/client";
import type {
  PaymentList,
  PaymentListDetail,
  PaymentListsData,
  PaymentListPayment,
} from "../types/paymentList.types";

export async function getPaymentListsData(
  storeId: string
): Promise<PaymentListsData> {
  const supabase = createClient();

  const { data: lists, error: listsError } = await supabase
    .from("payment_lists")
    .select(`
      id,
      customer_id,
      cutoff_date,
      payment_date,
      is_active,
      created_at,
      customer:customers!inner (
        id,
        full_name,
        document_number,
        phone,
        address
      )
    `)
    .eq("customers.store_id", storeId)
    .order("payment_date", { ascending: true });

  if (listsError) throw listsError;

  const listRecords = lists ?? [];
  const listIds = listRecords.map((list) => list.id);

  if (listIds.length === 0) {
    return {
      paymentLists: [],
      totalLists: 0,
      totalAmount: 0,
      totalCapital: 0,
      totalInterest: 0,
    };
  }

  const { data: payments, error: paymentsError } = await supabase
    .from("payments")
    .select("payment_list_id, amount, late_fee, actual_payment_date, change_amount")
    .in("payment_list_id", listIds);

  if (paymentsError) throw paymentsError;

  const paymentByListId = new Map<string, PaymentListPayment>(
    (payments ?? []).map((payment) => [
      payment.payment_list_id,
      {
        amount: Number(payment.amount),
        late_fee: Number(payment.late_fee),
        actual_payment_date: payment.actual_payment_date,
        change_amount: Number(payment.change_amount),
      },
    ])
  );

  const { data: details, error: detailsError } = await supabase
    .from("payment_list_details")
    .select(`
      id,
      payment_list_id,
      purchase_id,
      installment_id,
      interest_days,
      interest,
      capital
    `)
    .in("payment_list_id", listIds);

  if (detailsError) throw detailsError;

  const detailRecords = details ?? [];

  const installmentIds = [
    ...new Set(
      detailRecords
        .map((detail) => detail.installment_id)
        .filter((id): id is string => id !== null)
    ),
  ];

  let installments: {
    id: string;
    installment_number: number;
    installment_amount: number;
    due_date: string;
  }[] = [];

  if (installmentIds.length > 0) {
    const { data, error } = await supabase
      .from("installments")
      .select("id, installment_number, installment_amount, due_date")
      .in("id", installmentIds);

    if (error) throw error;

    installments = (data ?? []).map((item) => ({
      ...item,
      installment_amount: Number(item.installment_amount),
    }));
  }

  const installmentById = new Map(
    installments.map((item) => [item.id, item])
  );

  const detailsByListId = new Map<string, PaymentListDetail[]>();

  for (const detail of detailRecords) {
    const installment = detail.installment_id
      ? installmentById.get(detail.installment_id)
      : undefined;

    const mappedDetail: PaymentListDetail = {
      id: detail.id,
      payment_list_id: detail.payment_list_id,
      purchase_id: detail.purchase_id,
      installment_id: detail.installment_id,
      interest_days: detail.interest_days,
      interest: Number(detail.interest),
      capital: Number(detail.capital),
      installment_number: installment?.installment_number ?? null,
      installment_amount: installment?.installment_amount ?? null,
      due_date: installment?.due_date ?? null,
    };

    const currentDetails =
      detailsByListId.get(detail.payment_list_id) ?? [];

    currentDetails.push(mappedDetail);
    detailsByListId.set(detail.payment_list_id, currentDetails);
  }

  const paymentLists: PaymentList[] = listRecords.map((list) => {
    const customer = Array.isArray(list.customer)
      ? list.customer[0]
      : list.customer;

    const listDetails = detailsByListId.get(list.id) ?? [];

    return {
      id: list.id,
      customer_id: list.customer_id,
      cutoff_date: list.cutoff_date,
      payment_date: list.payment_date,
      is_active: list.is_active,
      created_at: list.created_at,
      payment: paymentByListId.get(list.id) ?? null,
      customer: {
        id: customer.id,
        full_name: customer.full_name,
        document_number: customer.document_number,
        phone: customer.phone,
        address: customer.address,
      },
      details: listDetails,
    };
  });

  const totalCapital = paymentLists.reduce(
    (total, list) =>
      total +
      list.details.reduce((sum, detail) => sum + detail.capital, 0),
    0
  );

  const totalInterest = paymentLists.reduce(
    (total, list) =>
      total +
      list.details.reduce((sum, detail) => sum + detail.interest, 0),
    0
  );

  return {
    paymentLists,
    totalLists: paymentLists.length,
    totalCapital,
    totalInterest,
    totalAmount: totalCapital + totalInterest,
  };
}

export async function getPaymentListById(
  paymentListId: string,
  storeId: string
): Promise<PaymentList | null> {
  const supabase = createClient();

  const { data: list, error: listError } = await supabase
    .from("payment_lists")
    .select(`
      id,
      customer_id,
      cutoff_date,
      payment_date,
      is_active,
      created_at,
      customer:customers!inner (
        id,
        full_name,
        document_number,
        phone,
        address
      )
    `)
    .eq("id", paymentListId)
    .eq("customers.store_id", storeId)
    .maybeSingle();

  if (listError) throw listError;
  if (!list) return null;

  const { data: details, error: detailsError } = await supabase
    .from("payment_list_details")
    .select(`
      id,
      payment_list_id,
      purchase_id,
      installment_id,
      interest_days,
      interest,
      capital
    `)
    .eq("payment_list_id", paymentListId);

  if (detailsError) throw detailsError;

  const detailRecords = details ?? [];

  const { data: paymentRecord, error: paymentError } = await supabase
    .from("payments")
    .select("amount, late_fee, actual_payment_date, change_amount")
    .eq("payment_list_id", paymentListId)
    .maybeSingle();

  if (paymentError) throw paymentError;

  const payment: PaymentListPayment | null = paymentRecord
    ? {
        amount: Number(paymentRecord.amount),
        late_fee: Number(paymentRecord.late_fee),
        actual_payment_date: paymentRecord.actual_payment_date,
        change_amount: Number(paymentRecord.change_amount),
      }
    : null;

  const installmentIds = [
    ...new Set(
      detailRecords
        .map((detail) => detail.installment_id)
        .filter((id): id is string => id !== null)
    ),
  ];

  let installments: {
    id: string;
    installment_number: number;
    installment_amount: number;
    due_date: string;
  }[] = [];

  if (installmentIds.length > 0) {
    const { data, error } = await supabase
      .from("installments")
      .select("id, installment_number, installment_amount, due_date")
      .in("id", installmentIds);

    if (error) throw error;

    installments = (data ?? []).map((item) => ({
      ...item,
      installment_amount: Number(item.installment_amount),
    }));
  }

  const installmentById = new Map(
    installments.map((item) => [item.id, item])
  );

  const mappedDetails: PaymentListDetail[] = detailRecords.map(
    (detail) => {
      const installment = detail.installment_id
        ? installmentById.get(detail.installment_id)
        : undefined;

      return {
        id: detail.id,
        payment_list_id: detail.payment_list_id,
        purchase_id: detail.purchase_id,
        installment_id: detail.installment_id,
        interest_days: detail.interest_days,
        interest: Number(detail.interest),
        capital: Number(detail.capital),
        installment_number: installment?.installment_number ?? null,
        installment_amount: installment?.installment_amount ?? null,
        due_date: installment?.due_date ?? null,
      };
    }
  );

  const customer = Array.isArray(list.customer)
    ? list.customer[0]
    : list.customer;

  return {
    id: list.id,
    customer_id: list.customer_id,
    cutoff_date: list.cutoff_date,
    payment_date: list.payment_date,
    is_active: list.is_active,
    created_at: list.created_at,
    payment,
    customer: {
      id: customer.id,
      full_name: customer.full_name,
      document_number: customer.document_number,
      phone: customer.phone,
      address: customer.address,
    },
    details: mappedDetails,
  };
}

