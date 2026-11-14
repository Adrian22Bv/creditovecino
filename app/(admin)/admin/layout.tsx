import AdminLayout from "@/src/modules/admin/components/AdminLayout";

interface AdminRootLayoutProps {
  children: React.ReactNode;
}

export default function AdminRootLayout({
  children,
}: AdminRootLayoutProps) {
  return <AdminLayout>{children}</AdminLayout>;
}
