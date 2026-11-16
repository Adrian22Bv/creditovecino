
"use client";

import { Plus } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";

interface ProductsHeaderProps {
  onCreate: () => void;
}

export default function ProductsHeader({
  onCreate,
}: ProductsHeaderProps) {
  const { translations } = useI18n();
  const t = translations.products;

  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-2xl font-bold text-text">
          {t.title}
        </h1>
        <p className="mt-1 text-sm text-secondary">
          {t.description}
        </p>
      </div>

      <button
        type="button"
        onClick={onCreate}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
      >
        <Plus size={18} />
        {t.newProduct}
      </button>
    </div>
  );
}
