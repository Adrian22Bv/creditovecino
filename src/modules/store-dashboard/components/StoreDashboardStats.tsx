import {
  Users,
  ShoppingBag,
  CreditCard,
  Wallet,
} from "lucide-react";

import type { StoreDashboardStats as StoreStats } from "../types/storeDashboard.types";
import type { Language } from "@/src/shared/i18n";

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
            className="rounded-xl border border-line bg-surface p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted">
                {item.label}
              </p>

              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary-dark">
                <Icon className="size-5" />
              </div>
            </div>

            <p className="mt-4 text-2xl font-bold tracking-tight tabular-nums">
              {item.value}
            </p>
          </article>
        );
      })}
    </section>
  );
}