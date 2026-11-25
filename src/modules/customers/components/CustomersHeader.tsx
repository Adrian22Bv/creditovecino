
"use client";

import { UserPlus, Users } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";

interface CustomersHeaderProps {
  onAddCustomer: () => void;
}

export default function CustomersHeader({
  onAddCustomer,
}: CustomersHeaderProps) {
  const { translations } = useI18n();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {translations.customers.title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {translations.customers.description}
        </p>
      </div>

      <button
        type="button"
        onClick={onAddCustomer}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark">
        <UserPlus size={18} />
        {translations.customers.addCustomer}
      </button>
    </div>
  );
}
