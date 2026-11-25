
"use client";

import { Users, Wallet } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import type { CustomerStats } from "../types/customer.types";

interface CustomersStatsProps {
  stats: CustomerStats;
}

export default function CustomersStats({ stats }: CustomersStatsProps) {
  const { translations } = useI18n();

  const currency = new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    maximumFractionDigits: 2,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted">
            {translations.customers.totalCustomers}
          </p>
          <Users size={20} className="text-primary" />
        </div>

        <p className="mt-3 text-2xl font-bold text-ink">
          {stats.totalCustomers}
        </p>
      </div>

      <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted">
            {translations.customers.totalCreditLimit}
          </p>
          <Wallet size={20} className="text-primary" />
        </div>

        <p className="mt-3 text-2xl font-bold text-ink">
          {currency.format(stats.totalCreditLimit)}
        </p>
      </div>
    </div>
  );
}
