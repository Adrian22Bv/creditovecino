"use client";

import { useI18n } from "@/src/shared/i18n";

interface StoreStatusBadgeProps {
  isActive: boolean;
}

export default function StoreStatusBadge({
  isActive,
}: StoreStatusBadgeProps) {
  const { translations } = useI18n();
  const t = translations.stores.statusBadge;

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
        isActive
          ? "bg-success/10 text-success"
          : "bg-danger/10 text-danger"
      }`}
    >
      {isActive ? t.active : t.inactive}
    </span>
  );
}