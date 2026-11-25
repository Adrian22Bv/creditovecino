
import {
  Users,
  ShoppingBag,
  CreditCard,
  Wallet,
} from "lucide-react";

import type { Language } from "@/src/shared/i18n";
import type { StoreDashboardStats as StoreStats } from "../types/storeDashboard.types";

interface StoreDashboardStatsProps {
  stats: StoreStats;
  language: Language;
  translations: {
    customers: string;
    purchases: string;
    credits: string;
    pending: string;
  };
}

const localeByLanguage: Record<Language, string> = {
  es: "es-PE",
  en: "en-US",
  pt: "pt-BR",
};

export default function StoreDashboardStats({
  stats,
  language,
  translations,
}: StoreDashboardStatsProps) {
  const locale = localeByLanguage[language];

  const indicators = [
    {
      key: "customers",
      label: translations.customers,
      value: stats.customers.toLocaleString(locale),
      icon: Users,
    },
    {
      key: "purchases",
      label: translations.purchases,
      value: stats.purchases.toLocaleString(locale),
      icon: ShoppingBag,
    },
    {
      key: "credits",
      label: translations.credits,
      value: stats.credits.toLocaleString(locale),
      icon: CreditCard,
    },
    {
      key: "pending",
      label: translations.pending,
      value: new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "PEN",
        maximumFractionDigits: 2,
      }).format(stats.pending),
      icon: Wallet,
    },
  ] as const;

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {indicators.map((item) => {
        const Icon = item.icon;

        return (
          <article
            key={item.key}
            className="group min-w-0 rounded-2xl border border-line bg-surface p-5 transition-all duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-muted">
                  {item.label}
                </p>

                <p className="mt-4 break-words text-2xl font-bold tracking-tight text-ink tabular-nums sm:text-3xl">
                  {item.value}
                </p>
              </div>

              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-dark transition-all duration-200 group-hover:bg-primary group-hover:text-white">
                <Icon className="size-5" strokeWidth={1.8} />
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
