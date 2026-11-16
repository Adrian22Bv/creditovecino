
"use client";

import { Package, CheckCircle, XCircle } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import type { ProductStats } from "../types/product.types";

interface ProductsStatsProps {
  stats: ProductStats;
}

export default function ProductsStats({ stats }: ProductsStatsProps) {
  const { translations } = useI18n();
  const t = translations.products;

  const items = [
    {
      title: t.activeProducts,
      value: stats.activeProducts,
      icon: CheckCircle,
      color: "text-success",
    },
    {
      title: t.inactiveProducts,
      value: stats.inactiveProducts,
      icon: XCircle,
      color: "text-danger",
    },
    {
      title: t.totalProducts,
      value: stats.totalProducts.toLocaleString(),
      icon: Package,
      color: "text-primary-dark",
    },
  ];

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <article
            key={item.title}
            className="rounded-xl border border-border bg-surface p-5 shadow-sm"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-secondary">
                {item.title}
              </p>
              <Icon size={21} className={item.color} />
            </div>

            <p className="text-2xl font-bold text-text">{item.value}</p>
          </article>
        );
      })}
    </div>
  );
}
