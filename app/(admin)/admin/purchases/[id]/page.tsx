
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ShoppingBag,
  Store,
  User,
  CalendarDays,
  CreditCard,
  Loader2,
  Package,
  Receipt,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { getAdminPurchaseById } from "@/src/modules/admin/services/adminPurchaseService";
import type { PurchaseWithDetails } from "@/src/modules/purchases/types/purchase.types";

type AdminPurchaseDetail = PurchaseWithDetails & {
  store_id: string;
  store_name: string;
};

export default function AdminPurchaseDetailPage() {
  const params = useParams();
  const purchaseId = params.id as string;

  const { language, translations } = useI18n();
  const t = translations.purchaseDetail;

  const [purchase, setPurchase] = useState<AdminPurchaseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const locale =
    language === "pt"
      ? "pt-BR"
      : language === "en"
        ? "en-US"
        : "es-PE";

  const currency = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "PEN",
    }).format(amount);

  const formatDate = (date: string | null) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date(`${date.slice(0, 10)}T00:00:00`));
  };

  useEffect(() => {
    let active = true;

    async function loadPurchase() {
      try {
        setLoading(true);
        setError(null);

        const data = await getAdminPurchaseById(purchaseId);

        if (active) {
          setPurchase(data);

          if (!data) {
            setError(t.notFound);
          }
        }
      } catch (err) {
        console.error("Error loading purchase detail:", err);

        if (active) {
          setError(
            err instanceof Error ? err.message : t.loadError
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    if (purchaseId) {
      void loadPurchase();
    }

    return () => {
      active = false;
    };
  }, [purchaseId, t.notFound, t.loadError]);

  const statusLabels: Record<string, string> = {
    pending: t.pending,
    paid: t.paid,
    overdue: t.overdue,
    cancelled: t.cancelled,
  };

  const statusStyles: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    paid: "bg-green-100 text-green-800",
    overdue: "bg-red-100 text-red-800",
    cancelled: "bg-gray-100 text-gray-700",
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>{t.loading}</span>
        </div>
      </div>
    );
  }

  if (error || !purchase) {
    return (
      <div className="space-y-5">
        <Link
          href="/admin/purchases"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.back}
        </Link>

        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="font-medium text-red-700">
            {error ?? t.notFound}
          </p>
        </div>
      </div>
    );
  }

  const modalityLabel =
    purchase.modality === "cash" ? t.cash : t.credit;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="space-y-4">
        <Link
          href="/admin/purchases"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.back}
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-6 w-6 text-gray-700" />
              <h1 className="text-2xl font-bold text-gray-900">
                {t.title}
              </h1>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              {t.purchase} #{purchase.id.slice(0, 8)}
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-3 py-1.5 text-sm font-medium ${
              statusStyles[purchase.status] ?? "bg-gray-100 text-gray-700"
            }`}
          >
            {statusLabels[purchase.status] ?? purchase.status}
          </span>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Receipt className="h-4 w-4" />
            {t.total}
          </div>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {currency(purchase.total)}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <CreditCard className="h-4 w-4" />
            {t.modality}
          </div>
          <p className="mt-2 text-xl font-semibold text-gray-900">
            {modalityLabel}
          </p>
          {purchase.credit_modality && (
            <p className="mt-1 text-xs text-gray-500">
              {purchase.credit_modality === "installments"
                ? t.installments
                : t.endOfMonth}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <CalendarDays className="h-4 w-4" />
            {t.purchaseDate}
          </div>
          <p className="mt-2 font-semibold text-gray-900">
            {formatDate(purchase.purchase_date)}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Store className="h-4 w-4" />
            {t.store}
          </div>
          <p className="mt-2 font-semibold text-gray-900">
            {purchase.store_name}
          </p>
        </div>
      </div>

      {/* Cliente y compra */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-gray-500" />
            <h2 className="font-semibold text-gray-900">
              {t.customerInfo}
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-gray-500">{t.fullName}</p>
              <p className="font-medium text-gray-900">
                {purchase.customer.full_name}
              </p>
            </div>

            <div>
              <p className="text-gray-500">{t.document}</p>
              <p className="font-medium text-gray-900">
                {purchase.customer.document_number}
              </p>
            </div>

            <div>
              <p className="text-gray-500">{t.phone}</p>
              <p className="font-medium text-gray-900">
                {purchase.customer.phone || t.notRegistered}
              </p>
            </div>

            <div>
              <p className="text-gray-500">{t.email}</p>
              <p className="font-medium text-gray-900">
                {purchase.customer.email || t.notRegistered}
              </p>
            </div>

            <div>
              <p className="text-gray-500">{t.address}</p>
              <p className="font-medium text-gray-900">
                {purchase.customer.address || t.notRegisteredF}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-gray-500" />
            <h2 className="font-semibold text-gray-900">
              {t.purchaseInfo}
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-gray-500">{t.identifier}</p>
              <p className="break-all font-medium text-gray-900">
                {purchase.id}
              </p>
            </div>

            <div>
              <p className="text-gray-500">{t.expectedPaymentDate}</p>
              <p className="font-medium text-gray-900">
                {formatDate(purchase.expected_payment_date)}
              </p>
            </div>

            <div>
              <p className="text-gray-500">{t.financingTerm}</p>
              <p className="font-medium text-gray-900">
                {purchase.financing_months
                  ? `${purchase.financing_months} ${t.months}`
                  : t.notApplicable}
              </p>
            </div>

            <div>
              <p className="text-gray-500">{t.registrationDate}</p>
              <p className="font-medium text-gray-900">
                {formatDate(purchase.created_at)}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Productos */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900">{t.products}</h2>
          <p className="mt-1 text-sm text-gray-500">
            {purchase.items.length} {t.productsRegistered}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">{t.product}</th>
                <th className="px-5 py-3 text-right font-medium">
                  {t.quantity}
                </th>
                <th className="px-5 py-3 text-right font-medium">
                  {t.unitPrice}
                </th>
                <th className="px-5 py-3 text-right font-medium">
                  {t.subtotal}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {purchase.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-900">
                      {item.product.name}
                    </p>
                    {item.product.brand && (
                      <p className="mt-1 text-xs text-gray-500">
                        {item.product.brand}
                      </p>
                    )}
                  </td>

                  <td className="px-5 py-4 text-right text-gray-700">
                    {item.quantity}
                  </td>

                  <td className="px-5 py-4 text-right text-gray-700">
                    {currency(item.unit_price)}
                  </td>

                  <td className="px-5 py-4 text-right font-medium text-gray-900">
                    {currency(
                      item.subtotal ?? item.quantity * item.unit_price
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end border-t border-gray-200 bg-gray-50 p-5">
          <div className="text-right">
            <p className="text-sm text-gray-500">{t.total}</p>
            <p className="text-2xl font-bold text-gray-900">
              {currency(purchase.total)}
            </p>
          </div>
        </div>
      </section>

      {/* Cuotas */}
      {purchase.credit_modality === "installments" &&
        purchase.installments.length > 0 && (
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="border-b border-gray-200 p-5">
              <h2 className="font-semibold text-gray-900">
                {t.installmentSchedule}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {purchase.installments.length} {t.installmentsRegistered}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">{t.number}</th>
                    <th className="px-5 py-3 font-medium">{t.dueDate}</th>
                    <th className="px-5 py-3 text-right font-medium">
                      {t.capital}
                    </th>
                    <th className="px-5 py-3 text-right font-medium">
                      {t.interest}
                    </th>
                    <th className="px-5 py-3 text-right font-medium">
                      {t.amount}
                    </th>
                    <th className="px-5 py-3 text-right font-medium">
                      {t.endingBalance}
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {[...purchase.installments]
                    .sort(
                      (a, b) =>
                        a.installment_number - b.installment_number
                    )
                    .map((installment) => (
                      <tr key={installment.id}>
                        <td className="px-5 py-4 text-gray-700">
                          {installment.installment_number}
                        </td>
                        <td className="px-5 py-4 text-gray-700">
                          {formatDate(installment.due_date)}
                        </td>
                        <td className="px-5 py-4 text-right text-gray-700">
                          {currency(installment.amortization)}
                        </td>
                        <td className="px-5 py-4 text-right text-gray-700">
                          {currency(installment.interest)}
                        </td>
                        <td className="px-5 py-4 text-right font-medium text-gray-900">
                          {currency(installment.installment_amount)}
                        </td>
                        <td className="px-5 py-4 text-right text-gray-700">
                          {currency(installment.ending_balance)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
    </div>
  );
}
