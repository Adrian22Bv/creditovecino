
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingCart,
  Wallet,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Menu,
  X,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { getAdminProfile } from "@/src/modules/admin/services/adminSettingsService";
import { useI18n } from "@/src/shared/i18n";

const icons = [
  LayoutDashboard,
  Store,
  Package,
  ShoppingCart,
  Wallet,
  ChartNoAxesCombined,
  Settings,
];

const routes = [
  "/admin/dashboard",
  "/admin/stores",
  "/admin/products",
  "/admin/purchases",
  "/admin/payments",
  "/admin/reports",
  "/admin/settings",
];

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { translations } = useI18n();
  const t = translations.dashboard;
  const pathname = usePathname();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminName, setAdminName] = useState("CréditoVecino");

  useEffect(() => {
    let isMounted = true;

    async function loadAdminProfile() {
      try {
        const profile = await getAdminProfile();

        if (isMounted) {
          setAdminName(profile.full_name);
        }
      } catch (error) {
        console.error("Error al cargar el perfil del administrador:", error);
      }
    }

    void loadAdminProfile();

    return () => {
      isMounted = false;
    };
  }, [pathname]);

  const handleSignOut = async () => {
    const { signOut } = await import(
      "@/src/modules/auth/services/authService"
    );

    await signOut();
    window.location.href = "/login";
  };

  const isActive = (route: string) => pathname === route;

  return (
    <div className="min-h-screen bg-gradient-to-br from-canvas to-canvas-deep text-ink">
      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <Image
            src="/images/creditovecino-logo.jpeg"
            alt="Logo de CréditoVecino"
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
          className={`fixed inset-y-16 left-0 z-40 flex w-[214px] flex-col border-r border-line bg-surface transition-transform lg:sticky lg:top-0 lg:h-screen ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0`}
        >
          <Link
            href="/admin/dashboard"
            className="flex h-[76px] shrink-0 items-center gap-3 px-4"
          >
            <Image
              src="/images/creditovecino-logo.jpeg"
              alt="Logo de CréditoVecino"
              width={64}
              height={64}
              priority
              className="size-11 shrink-0 rounded-xl object-cover"
            />

            <span className="text-xl font-bold tracking-tight text-primary-dark">
              CréditoVecino
            </span>
          </Link>

          <nav className="flex-1 space-y-1 overflow-y-auto p-3">
            {t.navigation.slice(0, routes.length).map((label, index) => {
              const Icon = icons[index];
              const route = routes[index];
              const active = isActive(route);

              return (
                <Link
                  key={route}
                  href={route}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-canvas text-primary-dark"
                      : "text-muted hover:bg-field hover:text-ink"
                  }`}
                >
                  <Icon className="size-[18px] shrink-0" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Administrator information */}
          <div className="border-t border-line p-4">
            <div className="mb-3 flex items-center gap-3">
              <div className="grid size-9 place-items-center rounded-full bg-canvas text-primary-dark">
                <Users className="size-4" />
              </div>

              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">
                  {t.administrator}
                </p>

                <p className="truncate text-xs text-muted" title={adminName}>
                  {adminName}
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
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-surface py-2 lg:hidden">
        {[0, 1, 3, 6].map((index) => {
          const Icon = icons[index];
          const route = routes[index];
          const active = isActive(route);

          return (
            <Link
              key={route}
              href={route}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 text-[10px] ${
                active ? "text-primary-dark" : "text-muted"
              }`}
            >
              <Icon className="size-5" />
              <span>{t.navigation[index]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
