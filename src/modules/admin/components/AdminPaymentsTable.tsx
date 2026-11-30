"use client";

import { useI18n } from "@/src/shared/i18n";
import type { AdminPaymentList } from "../services/adminPaymentService";

interface Props {
  paymentLists: AdminPaymentList[];
  loading: boolean;
}

export default function AdminPaymentsTable({
  paymentLists,
  loading,
}: Props) {
  const { translations, language } = useI18n();
  const t = translations.adminPaymentsTable;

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

  if (paymentLists.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <p className="font-medium text-gray-700">
          {t.noRecords}
        </p>

        <p className="mt-1 text-sm text-gray-500">
          {t.modifyFilters}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-5 py-4 font-medium">{t.customer}</th>
              <th className="px-5 py-4 font-medium">{t.store}</th>
              <th className="px-5 py-4 font-medium">{t.dueDate}</th>
              <th className="px-5 py-4 font-medium">{t.paymentDate}</th>
              <th className="px-5 py-4 font-medium">{t.amountReceived}</th>
              <th className="px-5 py-4 font-medium">{t.status}</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {paymentLists.map((list) => (
              <tr key={list.id} className="hover:bg-gray-50">
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-900">
                    {list.customer.full_name}
                  </p>

                  <p className="text-xs text-gray-500">
                    {list.customer.document_number}
                  </p>
                </td>

                <td className="px-5 py-4 text-gray-700">
                  {list.store_name}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                  {formatDate(list.payment_date)}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                  {list.payment
                    ? formatDate(list.payment.actual_payment_date)
                    : "—"}
                </td>

                <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900">
                  {list.payment
                    ? currency(list.payment.amount)
                    : "—"}
                </td>

                <td className="px-5 py-4">
                  {list.payment ? (
                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
                      {t.paid}
                    </span>
                  ) : list.is_active ? (
                    <span className="rounded-full bg-yellow-50 px-2.5 py-1 text-xs font-medium text-yellow-700">
                      {t.pending}
                    </span>
                  ) : (
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                      {t.inactive}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
