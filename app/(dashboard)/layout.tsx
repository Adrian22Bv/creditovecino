
import StoreDashboardLayout from "@/src/modules/store-dashboard/components/StoreDashboardLayout";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <StoreDashboardLayout>
      {children}
    </StoreDashboardLayout>
  );
}
