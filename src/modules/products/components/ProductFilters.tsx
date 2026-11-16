
"use client";

import { Search } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import type { ProductFilters } from "../types/product.types";

interface ProductsFiltersProps {
  filters: ProductFilters;
  categories: string[];
  onFiltersChange: (filters: Partial<ProductFilters>) => void;
}

export default function ProductsFilters({
  filters,
  categories,
  onFiltersChange,
}: ProductsFiltersProps) {
  const { translations } = useI18n();
  const t = translations.products;

  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
        />

        <input
          type="text"
          value={filters.search}
          onChange={(event) =>
            onFiltersChange({ search: event.target.value })
          }
          placeholder={t.searchPlaceholder}
          className="w-full rounded-lg border border-border bg-field py-2.5 pl-10 pr-4 text-sm text-text outline-none focus:border-primary"
        />
      </div>

      <select
        value={filters.category}
        onChange={(event) =>
          onFiltersChange({ category: event.target.value })
        }
        className="rounded-lg border border-border bg-field px-4 py-2.5 text-sm text-text outline-none focus:border-primary"
      >
        <option value="all">{t.allCategories}</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>

      <select
        value={filters.status}
        onChange={(event) =>
          onFiltersChange({
            status: event.target.value as ProductFilters["status"],
          })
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
