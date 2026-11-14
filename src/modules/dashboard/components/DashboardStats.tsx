import { Store, Users, FileText, CreditCard } from "lucide-react";
import StatCard from "./StatCard";
import type { DashboardStatsData } from "../types/dashboard.types";

interface DashboardStatsProps {
  translations: {
    activeStores: string;
    customers: string;
    credits: string;
    pending: string;
  };
  stats: DashboardStatsData;
}

export default function DashboardStats({
  translations,
  stats,
}: DashboardStatsProps) {
  const indicators = [
    {
      key: "activeStores",
      value: String(stats.activeStores),
      icon: Store,
    },
    {
      key: "customers",
      value: String(stats.customers),
      icon: Users,
    },
    {
      key: "credits",
      value: String(stats.credits),
      icon: FileText,
    },
    {
      key: "pending",
      value: `S/ ${stats.pending.toFixed(2)}`,
      icon: CreditCard,
    },
  ] as const;

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {indicators.map((item) => (
        <StatCard
          key={item.key}
          label={translations[item.key]}
          value={item.value}
          icon={item.icon}
        />
      ))}
    </section>
  );
}
