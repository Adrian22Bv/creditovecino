interface DashboardHeaderProps {
  title: string;
  subtitle: string;
}

export default function DashboardHeader({
  title,
  subtitle,
}: DashboardHeaderProps) {
  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold sm:text-[28px]">
        {title}
      </h1>

      <p className="mt-2 text-sm text-muted">
        {subtitle}
      </p>
    </div>
  );
}
