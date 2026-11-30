"use client";

import { useI18n } from "@/src/shared/i18n";
import type { AdminAccount } from "../services/adminReportsService";

interface AdminReportsTableProps {
  accounts: AdminAccount[];
  isLoading: boolean;
}

export default function AdminReportsTable({
  accounts,
  isLoading,
}: AdminReportsTableProps) {
  const { translations, language } = useI18n();
  const t = translations.adminReportsTable;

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

  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 p-8 text-center text-gray-500">
        {t.loading}
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 p-8 text-center text-gray-500">
        {t.noAccounts}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left text-gray-600">
          <tr>
            <th className="px-4 py-3 font-medium">{t.customer}</th>
            <th className="px-4 py-3 font-medium">{t.document}</th>
            <th className="px-4 py-3 font-medium">{t.store}</th>
            <th className="px-4 py-3 text-right font-medium">{t.purchases}</th>
            <th className="px-4 py-3 text-right font-medium">{t.paid}</th>
            <th className="px-4 py-3 text-right font-medium">{t.interest}</th>
            <th className="px-4 py-3 text-right font-medium">{t.lateFees}</th>
            <th className="px-4 py-3 text-right font-medium">
              {t.outstandingBalance}
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {accounts.map((account) => (
            <tr key={account.customerId} className="hover:bg-gray-50">
              <td className="px-4 py-3 font-medium text-gray-900">
                {account.customerName}
              </td>
              <td className="px-4 py-3 text-gray-600">
                {account.documentNumber}
              </td>
              <td className="px-4 py-3 text-gray-600">
                {account.storeName}
              </td>
              <td className="px-4 py-3 text-right">
                {formatCurrency(account.totalPurchases)}
              </td>
              <td className="px-4 py-3 text-right text-green-700">
                {formatCurrency(account.totalPayments)}
              </td>
              <td className="px-4 py-3 text-right">
                {formatCurrency(account.totalInterest)}
              </td>
              <td className="px-4 py-3 text-right">
                {formatCurrency(account.totalLateFees)}
              </td>
              <td className="px-4 py-3 text-right font-semibold text-red-600">
                {formatCurrency(account.outstandingBalance)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
