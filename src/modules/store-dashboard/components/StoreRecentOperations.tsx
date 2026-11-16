import { Clock } from "lucide-react";

import type { Language } from "@/src/shared/i18n";
import type { StoreRecentOperation } from "../types/storeDashboard.types";

interface StoreRecentOperationsProps {
  operations: StoreRecentOperation[];
  language: Language;
  translations: {
    title: string;
    purchase: string;
    customer: string;
    date: string;
    amount: string;
    modality: string;
    status: string;
    empty: string;
    cash: string;
    credit: string;
    statusPending: string;
    statusPaid: string;
    statusOverdue: string;
    statusCancelled: string;
  };
}

const localeByLanguage: Record<Language, string> = {
  es: "es-PE",
  en: "en-US",
  pt: "pt-BR",
};

export default function StoreRecentOperations({
  operations,
  language,
  translations: t,
}: StoreRecentOperationsProps) {
  const locale = localeByLanguage[language];

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));

  const formatAmount = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "PEN",
    }).format(amount);

  const getStatus = (status: string) => {
    const statuses: Record<string, string> = {
      pending: t.statusPending,
      paid: t.statusPaid,
      overdue: t.statusOverdue,
      cancelled: t.statusCancelled,
    };

    return statuses[status.toLowerCase()] ?? status;
  };

  const getStatusStyle = (status: string) => {
    const styles: Record<string, string> = {
      pending: "bg-amber-100 text-amber-700",
      paid: "bg-green-100 text-green-700",
      overdue: "bg-red-100 text-red-700",
      cancelled: "bg-gray-100 text-gray-600",
    };

    return styles[status.toLowerCase()] ?? "bg-gray-100 text-gray-600";
  };

  return (
    <section className="mt-8 overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <div className="flex items-center gap-2 border-b border-line p-5">
        <Clock className="size-5 text-primary-dark" />
        <h2 className="text-lg font-semibold">{t.title}</h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left text-sm">
          <thead className="bg-table-header text-muted">
            <tr>
              {[t.purchase, t.customer, t.date, t.amount, t.modality, t.status].map(
                (heading) => (
                  <th key={heading} className="px-5 py-4 font-semibold">
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>

          <tbody>
            {operations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-muted">
                  {t.empty}
                </td>
              </tr>
            ) : (
              operations.map((operation) => (
                <tr key={operation.id} className="border-t border-line">
                  <td className="px-5 py-4 font-medium">
                    COMP-{operation.id.slice(-4).toUpperCase()}
                  </td>

                  <td className="px-5 py-4">{operation.customerName}</td>

                  <td className="px-5 py-4">
                    {formatDate(operation.purchaseDate)}
                  </td>

                  <td className="px-5 py-4 font-medium tabular-nums">
                    {formatAmount(operation.amount)}
                  </td>

                  <td className="px-5 py-4">
                    {operation.modality.toLowerCase() === "credit"
                      ? t.credit
                      : t.cash}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(operation.status)}`}
                    >
                      {getStatus(operation.status)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}