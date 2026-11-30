"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

import {
  getCustomerProfile,
  type CustomerProfile,
} from "@/src/modules/customer-portal/services/customerProfileService";
import { useI18n } from "@/src/shared/i18n";

function formatMoney(amount: number, currency: string, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

function formatDate(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function ProfileField({
  label,
  value,
  notRegistered,
}: {
  label: string;
  value: string | null;
  notRegistered: string;
}) {
  return (
    <div className="min-w-0 border-b border-slate-100 py-4">
      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-medium text-slate-900">
        {value || notRegistered}
      </p>
    </div>
  );
}

export default function CustomerProfilePage() {
  const { translations, language } = useI18n();
  const t = translations.customerProfile;

  const locale =
    language === "pt"
      ? "pt-BR"
      : language === "en"
        ? "en-US"
        : "es-PE";

  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCustomerProfile();
      setProfile(data);
    } catch (err) {
      console.error("Error al cargar perfil:", err);
      setError(t.loadError);
    } finally {
      setLoading(false);
    }
  }, [t.loadError]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-slate-500">
        <RefreshCw size={21} className="animate-spin text-blue-700" />
        <p className="text-sm">{t.loading}</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm text-red-600">
          {error || t.profileNotFound}
        </p>

        <button
          type="button"
          onClick={() => void loadProfile()}
          className="mt-4 rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-800"
        >
          {t.retry}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      {/* Encabezado */}
      <header className="border-b border-slate-200 pb-5">
        <p className="text-sm font-medium text-blue-700">
          {t.portalLabel}
        </p>

        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
          {t.title}
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          {t.description}
        </p>
      </header>

      {/* Información personal */}
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <p className="text-xs font-medium uppercase tracking-wide text-blue-700">
            {t.customerLabel}
          </p>

          <h2 className="mt-1 text-lg font-semibold text-slate-900">
            {profile.full_name}
          </h2>
        </div>

        <div className="px-6 py-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Información personal
          </h3>

          <div className="mt-2 grid grid-cols-1 gap-x-12 sm:grid-cols-2">
            <ProfileField
              label={t.fullName}
              value={profile.full_name}
              notRegistered={t.notRegistered}
            />

            <ProfileField
              label={t.documentType}
              value={profile.document_type}
              notRegistered={t.notRegistered}
            />

            <ProfileField
              label={t.documentNumber}
              value={profile.document_number}
              notRegistered={t.notRegistered}
            />

            <ProfileField
              label={t.phone}
              value={profile.phone}
              notRegistered={t.notRegistered}
            />

            <ProfileField
              label={t.customerEmail}
              value={profile.email}
              notRegistered={t.notRegistered}
            />

            <ProfileField
              label={t.accountEmail}
              value={profile.account_email}
              notRegistered={t.notRegistered}
            />

            <div className="sm:col-span-2">
              <ProfileField
                label={t.address}
                value={profile.address}
                notRegistered={t.notRegistered}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Información de cuenta */}
      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-base font-semibold text-slate-900">
            {t.accountInformation}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {t.accountDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="px-6 py-5">
            <p className="text-xs font-medium text-slate-500">
              {t.creditLimit}
            </p>

            <p className="mt-2 text-xl font-semibold tracking-tight text-blue-700">
              {formatMoney(
                profile.credit_limit,
                profile.currency,
                locale
              )}
            </p>
          </div>

          <div className="px-6 py-5">
            <p className="text-xs font-medium text-slate-500">
              {t.customerSince}
            </p>

            <p className="mt-2 text-base font-semibold text-slate-900">
              {formatDate(profile.created_at, locale)}
            </p>
          </div>
        </div>
      </section>

      {/* Protección de datos */}
      <div className="flex items-start gap-3 border-t border-slate-200 pt-4">
        <ShieldCheck
          size={18}
          className="mt-0.5 shrink-0 text-blue-700"
          strokeWidth={1.8}
        />

        <div>
          <p className="text-sm font-medium text-slate-800">
            {t.dataProtection}
          </p>

          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            {t.dataProtectionDescription}
          </p>
        </div>
      </div>
    </div>
  );
}
