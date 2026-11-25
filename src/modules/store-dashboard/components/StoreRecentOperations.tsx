
import { Clock, ArrowUpRight } from "lucide-react";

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
      minimumFractionDigits: 2,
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
      pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
      paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
      overdue: "bg-red-50 text-red-700 ring-red-600/20",
      cancelled: "bg-gray-100 text-gray-600 ring-gray-500/20",
    };

    return (
      styles[status.toLowerCase()] ??
      "bg-gray-100 text-gray-600 ring-gray-500/20"
    );
  };

  const subtitle =
    language === "en"
      ? "Latest recorded transactions"
      : language === "pt"
        ? "Últimas operações registradas"
        : "Últimas transacciones registradas";

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <div className="flex items-center justify-between border-b border-line px-5 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
            <Clock className="size-5" strokeWidth={1.8} />
          </div>

          <div>
            <h2 className="font-semibold tracking-tight text-ink">
              {t.title}
            </h2>
            <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
          </div>
        </div>

        <ArrowUpRight className="size-5 text-muted" />
      </div>

      {operations.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary-dark">
            <Clock className="size-5" />
          </div>

          <p className="text-sm font-medium text-ink">{t.empty}</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-background/70 text-muted">
              <tr>
                {[t.purchase, t.customer, t.date, t.amount, t.modality, t.status].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-6 py-4 text-xs font-semibold uppercase tracking-wide"
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-line/70">
              {operations.map((operation) => (
                <tr
                  key={operation.id}
                  className="transition-colors duration-150 hover:bg-background/60"
                >
                  <td className="whitespace-nowrap px-6 py-4">
                    <span className="font-semibold text-primary-dark">
                      COMP-{operation.id.slice(-4).toUpperCase()}
                    </span>
                  </td>

                  <td className="max-w-[220px] truncate px-6 py-4 font-medium text-ink">
                    {operation.customerName}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-muted">
                    {formatDate(operation.purchaseDate)}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 font-semibold tabular-nums text-ink">
                    {formatAmount(operation.amount)}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-muted">
                    {operation.modality.toLowerCase() === "credit"
                      ? t.credit
                      : t.cash}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${getStatusStyle(operation.status)}`}
                    >
                      {getStatus(operation.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
