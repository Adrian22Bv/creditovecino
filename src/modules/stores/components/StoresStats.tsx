
"use client";

import { Store, Users } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import type { StoreStats } from "../types/store.types";

interface StoresStatsProps {
  stats: StoreStats;
}

export default function StoresStats({ stats }: StoresStatsProps) {
  const { translations } = useI18n();
  const t = translations.stores;

  const items = [
    {
      title: t.activeStores,
      value: stats.activeStores,
      icon: Store,
      color: "text-success",
    },
    {
      title: t.inactiveStores,
      value: stats.inactiveStores,
      icon: Store,
      color: "text-danger",
    },
    {
      title: t.totalCustomers,
      value: stats.totalCustomers.toLocaleString(),
      icon: Users,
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