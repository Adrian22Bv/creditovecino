"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  UserRound,
  LogOut,
  Menu,
  X,
  AlertCircle,
} from "lucide-react";
import { useEffect, useState } from "react";

import { useI18n } from "@/src/shared/i18n";
import { createClient } from "@/src/shared/supabase/client";
import {
  getCurrentPortalCustomer,
  type PortalCustomer,
} from "../services/customerPortalService";

interface CustomerPortalLayoutProps {
  children: React.ReactNode;
}

export default function CustomerPortalLayout({
  children,
}: CustomerPortalLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { translations } = useI18n();
  const t = translations.customerPortalLayout;

  const [customer, setCustomer] = useState<PortalCustomer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    {
      label: t.dashboard,
      href: "/portal",
      icon: LayoutDashboard,
    },
    {
      label: t.myPurchases,
      href: "/portal/purchases",
      icon: ShoppingBag,
    },
    {
      label: t.myPayments,
      href: "/portal/payments",
      icon: CreditCard,
    },
    {
      label: t.myProfile,
      href: "/portal/account",
      icon: UserRound,
    },
  ];

  useEffect(() => {
    let isMounted = true;

    async function loadCustomer() {
      try {
        const data = await getCurrentPortalCustomer();

        if (isMounted) {
          setCustomer(data);
        }
      } catch (error) {
        console.error("Error loading customer portal:", error);

        if (!isMounted) return;

        const errorMessage =
          error instanceof Error ? error.message : "UNKNOWN_ERROR";

        if (
          errorMessage === "UNAUTHENTICATED" ||
          errorMessage === "UNAUTHORIZED"
        ) {
          router.replace("/login");
          return;
        }

        setLoadError(
          errorMessage === "CUSTOMER_NOT_LINKED"
            ? "CUSTOMER_NOT_LINKED"
            : "LOAD_ERROR"
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadCustomer();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const isActive = (href: string) => {
    if (href === "/portal") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas">
        <p className="text-sm text-muted">
          {t.loading}
        </p>
      </div>
    );
  }

  if (loadError || !customer) {
    const errorText =
      loadError === "CUSTOMER_NOT_LINKED"
        ? t.customerNotLinked
        : t.accountLoadError;

    return (
      <div className="grid min-h-screen place-items-center bg-canvas p-6">
        <div className="max-w-md text-center">
          <AlertCircle className="mx-auto mb-4 size-10 text-danger" />

          <h1 className="text-lg font-semibold text-ink">
            {t.accessError}
          </h1>

          <p className="mt-2 text-sm text-muted">
            {errorText}
          </p>

          <button
            type="button"
            onClick={handleSignOut}
            className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white"
          >
            {t.signOut}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-canvas to-canvas-deep text-ink">
      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
        <Link href="/portal" className="flex items-center gap-2">
          <Image
            src="/images/creditovecino-logo.jpeg"
            alt="CréditoVecino"
            width={64}
            height={64}
            priority
            className="size-9 rounded-lg object-cover"
          />

          <span className="font-bold text-primary-dark">
            CréditoVecino
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-lg p-2 hover:bg-field"
          aria-label={mobileMenuOpen ? t.closeMenu : t.openMenu}
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)] lg:min-h-screen">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-16 left-0 z-40 flex w-[230px] flex-col border-r border-line bg-surface transition-transform lg:sticky lg:top-0 lg:h-screen ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0`}
        >
          <Link
            href="/portal"
            className="flex h-[76px] shrink-0 items-center gap-3 px-4"
          >
            <Image
              src="/images/creditovecino-logo.jpeg"
              alt="CréditoVecino"
              width={64}
              height={64}
              priority
              className="size-11 shrink-0 rounded-xl object-cover"
            />

            <span className="text-xl font-bold tracking-tight text-primary-dark">
              CréditoVecino
            </span>
          </Link>

          <div className="mx-3 mb-4 rounded-xl border border-line bg-field/70 p-3">
            <p className="text-xs text-muted">
              {t.customerPortal}
            </p>

            <p className="mt-1 truncate text-sm font-semibold">
              {customer.full_name}
            </p>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-canvas text-primary-dark font-semibold"
                      : "text-muted hover:bg-field hover:text-ink"
                  }`}
                >
                  <Icon className="size-[18px] shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Customer information */}
          <div className="border-t border-line p-4">
            <div className="mb-3 flex items-center gap-3">
              <div className="grid size-9 shrink-0 place-items-center rounded-full bg-canvas text-primary-dark">
                <UserRound className="size-4" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">
                  {t.customer}
                </p>
                <p className="truncate text-xs text-muted">
                  {customer.full_name}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted hover:bg-field hover:text-danger"
            >
              <LogOut className="size-4" />
              {t.signOut}
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1 p-4 pb-24 sm:p-6 lg:p-8 lg:pb-8">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-surface py-2 lg:hidden">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 text-[10px] ${
                active ? "text-primary-dark" : "text-muted"
              }`}
            >
              <Icon className="size-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Mobile menu backdrop */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label={t.closeMenu}
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-16 z-30 bg-black/20 lg:hidden"
        />
      )}
    </div>
  );
}
