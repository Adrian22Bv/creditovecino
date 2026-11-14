
"use client";

import { Search } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";

export type StoreStatusFilter = "all" | "active" | "inactive";

interface StoresFiltersProps {
  search: string;
  status: StoreStatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: StoreStatusFilter) => void;
}

export default function StoresFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: StoresFiltersProps) {
  const { translations } = useI18n();
  const t = translations.stores;

  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
        />

        <input
          type="text"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full rounded-lg border border-border bg-field py-2.5 pl-10 pr-4 text-sm text-text outline-none focus:border-primary"
        />
      </div>

      <select
        value={status}
        onChange={(event) =>
          onStatusChange(event.target.value as StoreStatusFilter)
        }
        className="rounded-lg border border-border bg-field px-4 py-2.5 text-sm text-text outline-none focus:border-primary"
      >
        <option value="all">{t.statusLabel}: {t.all}</option>
        <option value="active">{t.active}</option>
        <option value="inactive">{t.inactive}</option>
      </select>
    </div>
  );
}