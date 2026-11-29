
"use client";

import Link from "next/link";
import { Eye, ShoppingBag } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import type { Purchase } from "../types/purchase.types";

interface PurchasesTableProps {
  purchases: Purchase[];
  loading: boolean;
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  paid: "bg-emerald-100 text-emerald-700",
  overdue: "bg-red-100 text-red-700",
  cancelled: "bg-gray-100 text-gray-700",
};

export default function PurchasesTable({
  purchases,
  loading,
}: PurchasesTableProps) {
  const { translations, language } = useI18n();
  const t = translations.purchases;

  const locale =
    language === "en"
      ? "en-US"
      : language === "pt"
        ? "pt-BR"
        : "es-PE";

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "PEN",
    }).format(Number(amount));

  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(locale);

  const statusLabels: Record<string, string> = {
    pending: t.pending,
    paid: t.paid,
    overdue: t.overdue,
    cancelled: t.cancelled,
  };

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-sm text-muted">
        {t.loading}
      </div>
    );
  }

  if (purchases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-4 rounded-full bg-field p-4">
          <ShoppingBag className="size-7 text-muted" />
        </div>

        <h3 className="font-semibold text-ink">
          {t.emptyTitle}
        </h3>

        <p className="mt-1 text-sm text-muted">
          {t.emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b border-line bg-field/50">
          <tr className="text-left text-muted">
            <th className="px-5 py-4 font-medium">{t.date}</th>
            <th className="px-5 py-4 font-medium">{t.customer}</th>
            <th className="px-5 py-4 font-medium">{t.modality}</th>
            <th className="px-5 py-4 font-medium">{t.total}</th>
            <th className="px-5 py-4 font-medium">{t.status}</th>
            <th className="px-5 py-4 text-right font-medium">
              {t.actions}
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-line">
          {purchases.map((purchase) => (
            <tr
              key={purchase.id}
              className="transition hover:bg-field/40"
            >
              <td className="whitespace-nowrap px-5 py-4 text-ink">
                {formatDate(purchase.purchase_date)}
              </td>

              <td className="px-5 py-4">
                <p className="font-medium text-ink">
                  {purchase.customer?.full_name ??
                    t.customerUnavailable}
                </p>

                <p className="mt-0.5 text-xs text-muted">
                  {purchase.customer?.document_number ?? "—"}
                </p>
              </td>

              <td className="px-5 py-4">
                <span
                  className={
                    purchase.modality === "credit"
                      ? "font-medium text-blue-600"
                      : "font-medium text-emerald-600"
                  }
                >
                  {purchase.modality === "credit"
                    ? t.credit
                    : t.cash}
                </span>
              </td>

              <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">
                {formatCurrency(purchase.total)}
              </td>

              <td className="px-5 py-4">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                    STATUS_STYLES[purchase.status] ??
                    "bg-gray-100 text-gray-700"
                  }`}
                >
                  {statusLabels[purchase.status] ??
                    purchase.status}
                </span>
              </td>

              <td className="px-5 py-4 text-right">
                <Link
                  href={`/purchases/${purchase.id}`}
                  title={t.viewPurchase}
                  className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-medium text-ink transition hover:bg-field"
                >
                  <Eye className="size-4" />
                  {t.view}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
