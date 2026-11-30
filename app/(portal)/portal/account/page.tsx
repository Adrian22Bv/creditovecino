"use client";

import { useCallback, useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  FileText,
  CalendarDays,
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
  icon: Icon,
  notRegistered,
}: {
  label: string;
  value: string | null;
  icon: React.ElementType;
  notRegistered: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 p-4">
      <div className="rounded-lg bg-slate-50 p-2">
        <Icon size={18} className="text-slate-500" />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || notRegistered}
        </p>
      </div>
    </div>
  );
}

export default function CustomerProfilePage() {
  const { translations, language } = useI18n();
  const t = translations.customerProfile;
  const locale =
    language === "pt" ? "pt-BR" : language === "en" ? "en-US" : "es-PE";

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
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-slate-400">
        <RefreshCw size={26} className="animate-spin" />
        <p className="text-sm">{t.loading}</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-xl border border-red-100 bg-white p-8 text-center">
        <p className="text-sm text-red-600">
          {error || t.profileNotFound}
        </p>
        <button
          onClick={() => void loadProfile()}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
        >
          {t.retry}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      {/* Encabezado */}
      <div>
        <p className="text-sm font-medium text-blue-500">
          {t.portalLabel}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          {t.title}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {t.description}
        </p>
      </div>

      {/* Tarjeta principal */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-7">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-white/20 p-4">
              <UserRound size={30} className="text-white" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-white">
                {profile.full_name}
              </h2>
              <p className="mt-1 text-sm text-blue-100">
                {t.customerLabel}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <ProfileField
            label={t.fullName}
            value={profile.full_name}
            icon={UserRound}
            notRegistered={t.notRegistered}
          />

          <ProfileField
            label={t.documentType}
            value={profile.document_type}
            icon={FileText}
            notRegistered={t.notRegistered}
          />

          <ProfileField
            label={t.documentNumber}
            value={profile.document_number}
            icon={CreditCard}
            notRegistered={t.notRegistered}
          />

          <ProfileField
            label={t.phone}
            value={profile.phone}
            icon={Phone}
            notRegistered={t.notRegistered}
          />

          <ProfileField
            label={t.customerEmail}
            value={profile.email}
            icon={Mail}
            notRegistered={t.notRegistered}
          />

          <ProfileField
            label={t.accountEmail}
            value={profile.account_email}
            icon={ShieldCheck}
            notRegistered={t.notRegistered}
          />

          <div className="sm:col-span-2">
            <ProfileField
              label={t.address}
              value={profile.address}
              icon={MapPin}
              notRegistered={t.notRegistered}
            />
          </div>
        </div>
      </div>

      {/* Información de cuenta */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="font-semibold text-slate-900">
            {t.accountInformation}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {t.accountDescription}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-blue-50 p-5">
            <div className="flex items-center gap-2 text-blue-600">
              <CreditCard size={19} />
              <p className="text-sm font-medium">{t.creditLimit}</p>
            </div>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              {formatMoney(profile.credit_limit, profile.currency, locale)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-5">
            <div className="flex items-center gap-2 text-slate-500">
              <CalendarDays size={19} />
              <p className="text-sm font-medium">{t.customerSince}</p>
            </div>

            <p className="mt-3 text-lg font-bold text-slate-900">
              {formatDate(profile.created_at, locale)}
            </p>
          </div>
        </div>
      </div>

      {/* Aviso */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-amber-600" />

        <div>
          <p className="text-sm font-semibold text-amber-900">
            {t.dataProtection}
          </p>
          <p className="mt-1 text-sm text-amber-800">
            {t.dataProtectionDescription}
          </p>
        </div>
      </div>
    </div>
  );
}
