"use client";

import { Wallet } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";

export default function PaymentListsHeader() {
  const { translations } = useI18n();
  const t = translations.paymentLists;

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">
        {t.title}
      </h1>

      <p className="mt-1 text-sm text-muted-foreground">
        {t.description}
      </p>
    </div>
  );
}
