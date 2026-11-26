"use client";

import { CreditCard, ShoppingBag, Wallet } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";

interface PurchasesStatsProps {
  totalPurchases: number;
  cashPurchases: number;
  creditPurchases: number;
}

export default function PurchasesStats({
  totalPurchases,
  cashPurchases,
  creditPurchases,
}: PurchasesStatsProps) {
  const { translations } = useI18n();

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted">
            {translations.purchases.totalPurchases}
          </p>

          <ShoppingBag size={20} className="text-primary" />
        </div>

        <p className="mt-3 text-2xl font-bold text-ink">
          {totalPurchases}
        </p>
      </div>

      <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted">
            {translations.purchases.cashPurchases}
          </p>

          <Wallet size={20} className="text-primary" />
        </div>

        <p className="mt-3 text-2xl font-bold text-ink">
          {cashPurchases}
        </p>
      </div>

      <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted">
            {translations.purchases.creditPurchases}
          </p>

          <CreditCard size={20} className="text-primary" />
        </div>

        <p className="mt-3 text-2xl font-bold text-ink">
          {creditPurchases}
        </p>
      </div>
    </div>
  );
}