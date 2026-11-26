"use client";

import { Search, RotateCcw } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import type { PurchaseFilters } from "../types/purchase.types";

interface PurchasesFiltersProps {
  filters: PurchaseFilters;
  onFiltersChange: (filters: Partial<PurchaseFilters>) => void;
  onReset: () => void;
}

export default function PurchasesFilters({
  filters,
  onFiltersChange,
  onReset,
}: PurchasesFiltersProps) {
  const { translations } = useI18n();
  const t = translations.purchases;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />

        <input
          type="text"
          value={filters.search}
          onChange={(event) =>
            onFiltersChange({ search: event.target.value })
          }
          placeholder={t.searchPlaceholder}
          className="h-10 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-primary"
        />
      </div>

      <select
        value={filters.modality}
        onChange={(event) =>
          onFiltersChange({
            modality: event.target.value as PurchaseFilters["modality"],
          })
        }
        className="h-10 rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus:border-primary"
      >
        <option value="all">{t.allModalities}</option>
        <option value="cash">{t.cash}</option>
        <option value="credit">{t.credit}</option>
      </select>

      <select
        value={filters.status}
        onChange={(event) =>
          onFiltersChange({
            status: event.target.value as PurchaseFilters["status"],
          })
        }
        className="h-10 rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus:border-primary"
      >
        <option value="all">{t.allStatuses}</option>
        <option value="pending">{t.pending}</option>
        <option value="paid">{t.paid}</option>
        <option value="overdue">{t.overdue}</option>
        <option value="cancelled">{t.cancelled}</option>
      </select>

      <button
        type="button"
        onClick={onReset}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-medium text-ink transition hover:bg-field"
      >
        <RotateCcw size={16} />
        {t.clearFilters}
      </button>
    </div>
  );
}