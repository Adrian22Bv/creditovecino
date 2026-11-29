
"use client";

import { CalendarDays, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/src/shared/i18n";
import type { PaymentList } from "../types/paymentList.types";

interface PaymentListsTableProps {
  paymentLists: PaymentList[];
  loading: boolean;
}

export default function PaymentListsTable({
  paymentLists,
  loading,
}: PaymentListsTableProps) {
  const { translations, language } = useI18n();
  const t = translations.paymentLists;
  const router = useRouter();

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
    }).format(amount);

  const formatDate = (date: string) =>
    new Date(`${date}T00:00:00`).toLocaleDateString(locale);

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-sm text-muted">
        {t.loading}
      </div>
    );
  }

  if (paymentLists.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-4 rounded-full bg-field p-4">
          <Wallet className="size-7 text-muted" />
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
            <th className="px-5 py-4 font-medium">{t.customer}</th>
            <th className="px-5 py-4 font-medium">{t.cutoffDate}</th>
            <th className="px-5 py-4 font-medium">{t.paymentDate}</th>
            <th className="px-5 py-4 font-medium">{t.installments}</th>
            <th className="px-5 py-4 font-medium">{t.capital}</th>
            <th className="px-5 py-4 font-medium">{t.interest}</th>
            <th className="px-5 py-4 font-medium">{t.total}</th>
            <th className="px-5 py-4 font-medium">{t.status}</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-line">
          {paymentLists.map((list) => {
            const capital = list.details.reduce(
              (total, detail) => total + detail.capital,
              0
            );

            const interest = list.details.reduce(
              (total, detail) => total + detail.interest,
              0
            );

            return (
              <tr
                key={list.id}
                onClick={() => router.push(`/payments/${list.id}`)}
                className="cursor-pointer transition hover:bg-field/40"
              >
                <td className="px-5 py-4">
                  <p className="font-medium text-ink">
                    {list.customer?.full_name ??
                      t.customerUnavailable}
                  </p>

                  <p className="mt-0.5 text-xs text-muted">
                    {list.customer?.document_number ?? "—"}
                  </p>
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-ink">
                  {formatDate(list.cutoff_date)}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-ink">
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays className="size-4 text-muted" />
                    {formatDate(list.payment_date)}
                  </span>
                </td>

                <td className="px-5 py-4 text-ink">
                  {list.details.length}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-ink">
                  {formatCurrency(capital)}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-ink">
                  {formatCurrency(interest)}
                </td>

                <td className="whitespace-nowrap px-5 py-4">
                  <p className="font-semibold text-ink">
                    {formatCurrency(list.payment?.amount ?? capital + interest)}
                  </p>
                                    
                  {list.payment && (
                    <p className="mt-0.5 text-xs text-muted">
                      Pagado · Mora: {formatCurrency(list.payment.late_fee)}
                    </p>
                  )}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                      list.is_active
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {list.is_active ? t.active : t.inactive}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
