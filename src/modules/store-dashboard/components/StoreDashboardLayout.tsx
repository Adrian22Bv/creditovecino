"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Wallet,
  CreditCard,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Menu,
  X,
  Store,
} from "lucide-react";
import { useEffect, useState } from "react";

import { useI18n } from "@/src/shared/i18n";
import { createClient } from "@/src/shared/supabase/client";
import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";

interface StoreInfo {
  name: string;
  administratorName: string;
}

const icons = [
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Wallet,
  CreditCard,
  ChartNoAxesCombined,
  Settings,
];

const routes = [
  "/dashboard",
  "/products",
  "/customers",
  "/purchases",
  "/credits",
  "/payments",
  "/reports/account-statement",
  "/settings",
];

interface StoreDashboardLayoutProps {
  children: React.ReactNode;
}

export default function StoreDashboardLayout({
  children,
}: StoreDashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { translations } = useI18n();
  const t = translations.storeDashboard;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [storeInfo, setStoreInfo] = useState<StoreInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadStoreInfo() {
      try {
        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          router.replace("/login");
          return;
        }

        const [store, profileResult] = await Promise.all([
          getCurrentUserStore(),
          supabase
            .from("profiles")
            .select("full_name, role, is_active, must_change_password")
            .eq("id", user.id)
            .single(),
        ]);

        if (
          profileResult.error ||
          !profileResult.data ||
          profileResult.data.role !== "store_admin" ||
          !profileResult.data.is_active
        ) {
          throw new Error("PROFILE_NOT_FOUND");
        }

        if (profileResult.data.must_change_password) {
          router.replace("/change-password");
          return;
        }

        if (isMounted) {
          setStoreInfo({
            name: store.name,
            administratorName: profileResult.data.full_name,
          });
        }
      } catch (error) {
        console.error("Error loading store information:", error);

        if (isMounted) {
          setLoadError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadStoreInfo();

    return () => {
      isMounted = false;
    };
  }, [router]);

  useEffect(() => {
    const handleStoreUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{ name: string }>;

      if (!customEvent.detail?.name) return;

      setStoreInfo((current) =>
        current
          ? {
              ...current,
              name: customEvent.detail.name,
            }
          : current
      );
    };

    window.addEventListener("store-updated", handleStoreUpdated);

    return () => {
      window.removeEventListener("store-updated", handleStoreUpdated);
    };
  }, []);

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

  const isActive = (route: string) => pathname === route;

  const renderNavigation = (mobile = false) =>
    t.navigation.map((label, index) => {
      const Icon = icons[index];
      const route = routes[index];
      const active = isActive(route);
      const disabled = route === "#";

      return (
        <Link
          key={label}
          href={route}
          onClick={() => setMobileMenuOpen(false)}
          aria-disabled={disabled}
          aria-current={active ? "page" : undefined}
          tabIndex={disabled ? -1 : undefined}
          className={`flex ${
            mobile
              ? "flex-col items-center gap-1 text-[10px]"
              : "items-center gap-3 rounded-lg px-3 py-3 text-sm"
          } font-medium transition-colors ${
            active
              ? "bg-canvas text-primary-dark font-semibold"
              : "text-muted hover:bg-field hover:text-ink"
          } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
        >
          <Icon className={mobile ? "size-5" : "size-[18px] shrink-0"} />
          <span>{label}</span>
        </Link>
      );
    });

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas">
        <p className="text-sm text-muted">{t.loading}</p>
      </div>
    );
  }

  if (loadError || !storeInfo) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas p-6">
        <div className="max-w-md text-center">
          <Store className="mx-auto mb-4 size-10 text-muted" />
          <p className="text-sm text-danger">
            {t.storeNotFound}
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white"
          >
            {t.logout}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-canvas to-canvas-deep text-ink">
      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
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
          aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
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
            href="/dashboard"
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

          {/* Información de la tienda */}
          <div className="mx-3 mb-4 rounded-xl border border-line bg-field/70 p-3">
            <p className="text-xs text-muted">{t.title}</p>
            <p className="mt-1 truncate text-sm font-semibold">
              {storeInfo.name}
            </p>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            {renderNavigation()}
          </nav>

          {/* Información del administrador */}
          <div className="border-t border-line p-4">
            <div className="mb-3 flex items-center gap-3">
              <div className="grid size-9 shrink-0 place-items-center rounded-full bg-canvas text-primary-dark">
                <Users className="size-4" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">
                  {t.administrator}
                </p>
                <p className="truncate text-xs text-muted">
                  {storeInfo.name}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted hover:bg-field hover:text-danger"
            >
              <LogOut className="size-4" />
              {t.logout}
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
        {[0, 1, 2, 7].map((index) => {
          const Icon = icons[index];
          const route = routes[index];
          const active = isActive(route);
          const disabled = route === "#";

          return (
            <Link
              key={index}
              href={route}
              onClick={() => setMobileMenuOpen(false)}
              aria-disabled={disabled}
              tabIndex={disabled ? -1 : undefined}
              className={`flex flex-col items-center gap-1 text-[10px] ${
                active ? "text-primary-dark" : "text-muted"
              } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
            >
              <Icon className="size-5" />
              <span>{t.navigation[index]}</span>
            </Link>
          );
        })}
      </nav>

      {/* Mobile menu backdrop */}
      {mobileMenuOpen && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-16 z-30 bg-black/20 lg:hidden"
        />
      )}
    </div>
  );
}
