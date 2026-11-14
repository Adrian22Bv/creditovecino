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
    <article className="rounded-xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>

        <div className="grid size-10 place-items-center rounded-lg bg-canvas text-primary-dark">
          <Icon className="size-5" />
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold tabular-nums">{value}</p>
    </article>
  );
}
