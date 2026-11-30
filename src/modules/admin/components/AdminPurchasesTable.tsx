"use client";

import Link from "next/link";
import { useI18n } from "@/src/shared/i18n";
import type { AdminPurchase } from "../services/adminPurchaseService";

interface AdminPurchasesTableProps {
  purchases: AdminPurchase[];
  loading: boolean;
}

export default function AdminPurchasesTable({
  purchases,
  loading,
}: AdminPurchasesTableProps) {
  const { translations, language } = useI18n();
  const t = translations.adminPurchasesTable;

  const locale =
    language === "pt"
      ? "pt-BR"
      : language === "en"
        ? "en-US"
        : "es-PE";

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "PEN",
    }).format(amount);

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(`${date}T00:00:00`));

  if (loading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-500">
        {t.loading}
      </div>
    );
  }

  if (purchases.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <p className="font-medium text-gray-700">
          {t.noPurchases}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          {t.modifyFilters}
        </p>
      </div>
    );
  }

  const statusLabels: Record<string, string> = {
    pending: t.pending,
    paid: t.paid,
    overdue: t.overdue,
    cancelled: t.cancelled,
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-5 py-4 font-medium">{t.date}</th>
              <th className="px-5 py-4 font-medium">{t.customer}</th>
              <th className="px-5 py-4 font-medium">{t.store}</th>
              <th className="px-5 py-4 font-medium">{t.modality}</th>
              <th className="px-5 py-4 font-medium">{t.total}</th>
              <th className="px-5 py-4 font-medium">{t.status}</th>
              <th className="px-5 py-4 font-medium">{t.actions}</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {purchases.map((purchase) => (
              <tr key={purchase.id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                  {formatDate(purchase.purchase_date)}
                </td>

                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">
                    {purchase.customer?.full_name ?? t.noCustomer}
                  </p>
                  <p className="text-xs text-gray-500">
                    {purchase.customer?.document_number ?? "—"}
                  </p>
                </td>

                <td className="px-5 py-4 text-gray-700">
                  {purchase.store_name}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                    {purchase.modality === "cash"
                      ? t.cash
                      : t.credit}
                  </span>
                </td>

                <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900">
                  {formatCurrency(Number(purchase.total))}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                    {statusLabels[purchase.status] ?? purchase.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <Link
                    href={`/admin/purchases/${purchase.id}`}
                    className="font-medium text-blue-600 hover:text-blue-800"
                  >
                    {t.viewDetails}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
