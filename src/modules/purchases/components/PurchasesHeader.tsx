"use client";

import { ShoppingBag, ShoppingCart } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";

interface PurchasesHeaderProps {
  onAddPurchase: () => void;
}

export default function PurchasesHeader({
  onAddPurchase,
}: PurchasesHeaderProps) {
  const { translations } = useI18n();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {translations.purchases.title}
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          {translations.purchases.description}
        </p>
      </div>

      <button
        type="button"
        onClick={onAddPurchase}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
      >
        <ShoppingCart size={18} />
        {translations.purchases.newPurchase}
      </button>
    </div>
  );
}