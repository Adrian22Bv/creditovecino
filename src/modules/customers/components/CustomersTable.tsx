
"use client";

import { Eye, Pencil, Users } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import type { Customer } from "../types/customer.types";

interface CustomersTableProps {
  customers: Customer[];
  isLoading: boolean;
  onEditCustomer: (customer: Customer) => void;
  onViewCustomer: (customer: Customer) => void;
}

export default function CustomersTable({
  customers,
  isLoading,
  onEditCustomer,
  onViewCustomer,
}: CustomersTableProps) {
  const { translations, language } = useI18n();
  const t = translations.customers;

  const locale =
    language === "pt" ? "pt-BR" : language === "en" ? "en-US" : "es-PE";

  const dateFormatter = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const formatCurrency = (
    amount: number,
    currencyCode: "PEN" | "USD"
  ) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: 2,
    }).format(amount);

  const formatPercentage = (rate: number) =>
    new Intl.NumberFormat(locale, {
      style: "percent",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(rate);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-line bg-white p-10 text-center text-sm text-muted">
        {t.loading}
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-line bg-white px-6 py-12 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-canvas">
          <Users size={24} className="text-muted" />
        </div>
        <h3 className="font-semibold text-ink">{t.emptyTitle}</h3>
        <p className="mt-1 max-w-sm text-sm text-muted">
          {t.emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-[#E5EDF5]">
            <tr>
              <th className="px-5 py-3 font-semibold text-ink">
                {t.customerColumn}
              </th>
              <th className="px-5 py-3 font-semibold text-ink">
                {t.documentColumn}
              </th>
              <th className="px-5 py-3 font-semibold text-ink">
                {t.contactColumn}
              </th>
              <th className="px-5 py-3 font-semibold text-ink">
                {t.creditLimitColumn}
              </th>
              <th className="px-5 py-3 font-semibold text-ink">
                {t.registeredColumn}
              </th>
              <th className="px-5 py-3 text-right font-semibold text-ink">
                {t.actionsColumn}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {customers.map((customer) => (
              <tr
                key={customer.id}
                className="bg-white transition-colors hover:bg-field"
              >
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => onViewCustomer(customer)}
                    className="text-left font-medium text-ink transition hover:text-primary"
                  >
                    {customer.full_name}
                  </button>
                </td>

                <td className="px-5 py-4 text-ink">
                  <p>{customer.document_number}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {customer.document_type}
                  </p>
                </td>

                <td className="px-5 py-4 text-ink">
                  <p>{customer.phone || "—"}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {customer.email || "—"}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <p className="font-medium text-ink">
                    {formatCurrency(
                      Number(customer.credit_limit || 0),
                      customer.currency || "PEN"
                    )}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {customer.rate_type} ·{" "}
                    {formatPercentage(Number(customer.rate_value || 0))}
                  </p>
                </td>

                <td className="px-5 py-4 text-muted">
                  {dateFormatter.format(new Date(customer.created_at))}
                </td>

                <td className="px-5 py-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewCustomer(customer)}
                      title="Ver detalles"
                      aria-label={`Ver detalles de ${customer.full_name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink transition hover:bg-field"
                    >
                      <Eye size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditCustomer(customer)}
                      title={t.editCustomer}
                      aria-label={`${t.editCustomer}: ${customer.full_name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink transition hover:bg-field"
                    >
                      <Pencil size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-line bg-white px-5 py-3 text-xs text-muted">
        {customers.length} {t.customerCount}
      </div>
    </div>
  );
}
