import CustomerPortalLayout from "@/src/modules/customer-portal/components/CustomerPortalLayout";

interface PortalLayoutProps {
  children: React.ReactNode;
}

export default function PortalLayout({
  children,
}: PortalLayoutProps) {
  return (
    <CustomerPortalLayout>
      {children}
    </CustomerPortalLayout>
  );
}
