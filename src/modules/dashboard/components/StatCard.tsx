
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
}

export default function StatCard({
  label,
  value,
  icon: Icon,
}: StatCardProps) {
  return (
    <article className="group rounded-2xl border border-line bg-surface p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">
            {label}
          </p>

          <p className="mt-4 text-3xl font-bold tracking-tight text-ink tabular-nums">
            {value}
          </p>
        </div>

        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-dark transition-colors group-hover:bg-primary group-hover:text-white">
          <Icon className="size-5" strokeWidth={1.8} />
        </div>
      </div>
    </article>
  );
}
