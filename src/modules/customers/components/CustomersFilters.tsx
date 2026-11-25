
"use client";

import { Search, RotateCcw } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import type { CustomerFilters } from "../types/customer.types";

interface CustomersFiltersProps {
  filters: CustomerFilters;
  onFiltersChange: (filters: Partial<CustomerFilters>) => void;
  onReset: () => void;
}

export default function CustomersFilters({
  filters,
  onFiltersChange,
  onReset,
}: CustomersFiltersProps) {
  const { translations } = useI18n();

  const documentTypes = [
    { value: "all", label: translations.customers.allDocumentTypes },
    { value: "DNI", label: "DNI" },
    { value: "RUC", label: "RUC" },
    {
      value: "CE",
      label: translations.customers.foreignResidentCard,
    },
    { value: "PASSPORT", label: translations.customers.passport },
  ];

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
          placeholder={translations.customers.searchPlaceholder}
          className="h-10 w-full rounded-lg border border-line bg-white pl-10 pr-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-primary"
        />
      </div>

      <select
        value={filters.documentType}
        onChange={(event) =>
          onFiltersChange({ documentType: event.target.value })
        }
        className="h-10 rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus:border-primary"
      >
        {documentTypes.map((type) => (
          <option key={type.value} value={type.value}>
            {type.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={onReset}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-medium text-ink transition hover:bg-field"
      >
        <RotateCcw size={16} />
        {translations.customers.clearFilters}
      </button>
    </div>
  );
}
