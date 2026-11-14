
import { Clock, ArrowUpRight } from "lucide-react";
import type { RecentOperation } from "../types/dashboard.types";
import type { Language } from "@/src/shared/i18n";

interface RecentOperationsProps {
  language: Language;
  translations: {
    operations: string;
    allOperations: string;
    purchase: string;
    store: string;
    customer: string;
    date: string;
    amount: string;
    status: string;
    empty: string;
    statusPending: string;
    statusPaid: string;
    statusOverdue: string;
    statusCancelled: string;
  };
  operations: RecentOperation[];
}

const localeByLanguage: Record<Language, string> = {
  es: "es-PE",
  en: "en-US",
  pt: "pt-BR",
};

export default function RecentOperations({
  language,
  translations: t,
  operations,
}: RecentOperationsProps) {
  const locale = localeByLanguage[language];

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));

  const formatAmount = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "PEN",
    }).format(amount);

  const getStatusLabel = (status: string) => {
    const statuses: Record<string, string> = {
      pending: t.statusPending,
      paid: t.statusPaid,
      overdue: t.statusOverdue,
      cancelled: t.statusCancelled,
    };

    return statuses[status.toLowerCase()] ?? status;
  };

  const headings = [
    t.purchase,
    t.store,
    t.customer,
    t.date,
    t.amount,
    t.status,
  ];

  return (
    <section className="mt-8 overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
      <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Clock className="size-5 text-primary-dark" />
          <h2 className="text-lg font-semibold">{t.operations}</h2>
        </div>

        <button
          type="button"
          disabled
          className="flex items-center gap-2 text-sm font-semibold text-primary-dark opacity-60"
        >
          {t.allOperations}
          <ArrowUpRight className="size-4" />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-table-header text-muted">
            <tr>
              {headings.map((heading) => (
                <th key={heading} className="px-5 py-4 font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {operations.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-5 py-12 text-center text-muted"
                >
                  {t.empty}
                </td>
              </tr>
            ) : (
              operations.map((operation) => (
                <tr key={operation.id} className="border-t border-line">
                  <td className="px-5 py-4 font-medium">
                    COMP-{operation.id.slice(-4).toUpperCase()}
                  </td>
                  <td className="px-5 py-4">{operation.storeName}</td>
                  <td className="px-5 py-4">{operation.customerName}</td>
                  <td className="px-5 py-4">
                    {formatDate(operation.purchaseDate)}
                  </td>
                  <td className="px-5 py-4 font-medium tabular-nums">
                    {formatAmount(operation.amount)}
                  </td>
                  <td className="px-5 py-4">
                    {getStatusLabel(operation.status)}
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