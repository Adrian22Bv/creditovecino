
"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/src/shared/i18n";

import type {
  Customer,
  CreateCustomerDTO,
  UpdateCustomerDTO,
} from "../types/customer.types";

interface CustomerFormProps {
  customer?: Customer | null;
  storeId: string;
  isSaving: boolean;
  onSubmit: (
    data: CreateCustomerDTO | UpdateCustomerDTO
  ) => Promise<void>;
  onCancel: () => void;
}

interface CustomerFormData {
  full_name: string;
  document_type: string;
  document_number: string;
  phone: string;
  email: string;
  address: string;
  credit_limit: string;
  currency: "PEN" | "USD";
  rate_type: "TEA" | "TNA";
  rate_value: string;
  capitalization_days: string;
  grace_days: string;
  grace_type: "none" | "total" | "partial";
  daily_late_rate: string;
  max_financing_months: string;
  cutoff_day: string;
  days_after_cutoff: string;
}

const INITIAL_FORM: CustomerFormData = {
  full_name: "",
  document_type: "DNI",
  document_number: "",
  phone: "",
  email: "",
  address: "",
  credit_limit: "500",
  currency: "PEN",
  rate_type: "TNA",
  rate_value: "0.24",
  capitalization_days: "12",
  grace_days: "0",
  grace_type: "none",
  daily_late_rate: "0.001",
  max_financing_months: "12",
  cutoff_day: "30",
  days_after_cutoff: "5",
};

export default function CustomerForm({
  customer,
  storeId,
  isSaving,
  onSubmit,
  onCancel,
}: CustomerFormProps) {
  const { translations } = useI18n();
  const t = translations.customers;

  const [form, setForm] = useState<CustomerFormData>(INITIAL_FORM);
  const [error, setError] = useState("");

  useEffect(() => {
    if (customer) {
      setForm({
        full_name: customer.full_name,
        document_type: customer.document_type,
        document_number: customer.document_number,
        phone: customer.phone ?? "",
        email: customer.email ?? "",
        address: customer.address ?? "",
        credit_limit: String(customer.credit_limit ?? 0),
        currency: customer.currency ?? "PEN",
        rate_type: customer.rate_type ?? "TNA",
        rate_value: String(customer.rate_value ?? 0.24),
        capitalization_days: String(customer.capitalization_days ?? 12),
        grace_days: String(customer.grace_days ?? 0),
        grace_type: customer.grace_type ?? "none",
        daily_late_rate: String(customer.daily_late_rate ?? 0.001),
        max_financing_months: String(
          customer.max_financing_months ?? 12
        ),
        cutoff_day: String(customer.cutoff_day ?? 30),
        days_after_cutoff: String(
          customer.days_after_cutoff ?? 5
        ),
      });
    } else {
      setForm(INITIAL_FORM);
    }

    setError("");
  }, [customer]);

  const updateField = (
    field: keyof CustomerFormData,
    value: string
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    const creditLimit = Number(form.credit_limit);
    const rateValue = Number(form.rate_value);
    const capitalizationDays = Number(form.capitalization_days);
    const graceDays = Number(form.grace_days);
    const dailyLateRate = Number(form.daily_late_rate);
    const maxFinancingMonths = Number(form.max_financing_months);
    const cutoffDay = Number(form.cutoff_day);
    const daysAfterCutoff = Number(form.days_after_cutoff);

    if (
      !Number.isFinite(creditLimit) ||
      creditLimit < 0 ||
      creditLimit > 5000
    ) {
      setError("El límite de crédito debe estar entre 0 y 5,000.");
      return;
    }

    if (!Number.isFinite(rateValue) || rateValue <= 0) {
      setError("La tasa de interés debe ser mayor que 0.");
      return;
    }

    if (
      form.rate_type === "TNA" &&
      ![1, 12, 360].includes(capitalizationDays)
    ) {
      setError("La capitalización debe ser 1, 12 o 360 días.");
      return;
    }

    if (
      !Number.isInteger(graceDays) ||
      graceDays < 0 ||
      graceDays > 30
    ) {
      setError("Los días de gracia deben estar entre 0 y 30.");
      return;
    }

    if (!Number.isFinite(dailyLateRate) || dailyLateRate < 0) {
      setError("La tasa de interés moratorio no puede ser negativa.");
      return;
    }

    if (
      !Number.isInteger(maxFinancingMonths) ||
      maxFinancingMonths < 1 ||
      maxFinancingMonths > 12
    ) {
      setError("El plazo máximo debe estar entre 1 y 12 meses.");
      return;
    }

    if (
      !Number.isInteger(cutoffDay) ||
      cutoffDay < 1 ||
      cutoffDay > 31
    ) {
      setError("El día de corte debe estar entre 1 y 31.");
      return;
    }

    if (
      !Number.isInteger(daysAfterCutoff) ||
      daysAfterCutoff < 1 ||
      daysAfterCutoff > 30
    ) {
      setError("Los días después del corte deben estar entre 1 y 30.");
      return;
    }

    const payload = {
      full_name: form.full_name.trim(),
      document_type: form.document_type,
      document_number: form.document_number.trim(),
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      address: form.address.trim() || null,
      credit_limit: creditLimit,
      currency: form.currency,
      rate_type: form.rate_type,
      rate_value: rateValue,
      capitalization_days: capitalizationDays,
      grace_days: graceDays,
      grace_type: form.grace_type,
      daily_late_rate: dailyLateRate,
      max_financing_months: maxFinancingMonths,
      cutoff_day: cutoffDay,
      days_after_cutoff: daysAfterCutoff,
    };

    try {
      if (customer) {
        await onSubmit(payload);
      } else {
        await onSubmit({
          ...payload,
          store_id: storeId,
        });
      }
    } catch {
      setError(t.saveError);
    }
  };

  const inputClass =
    "mt-2 h-10 w-full rounded-lg border border-line bg-field px-3 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/15";

  const labelClass = "text-sm font-medium text-ink";

  const sectionClass =
    "border-b border-line pb-5 last:border-0 last:pb-0";

  const sectionTitleClass =
    "mb-4 text-base font-semibold text-ink";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Datos personales */}
      <section className={sectionClass}>
        <h3 className={sectionTitleClass}>Datos personales</h3>

        <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={labelClass}>
              {t.fullName} *
            </label>
            <input
              required
              maxLength={150}
              value={form.full_name}
              onChange={(e) =>
                updateField("full_name", e.target.value)
              }
              placeholder="Ej. Juan Pérez García"
              autoComplete="name"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              {t.documentType} *
            </label>
            <select
              required
              value={form.document_type}
              onChange={(e) =>
                updateField("document_type", e.target.value)
              }
              className={inputClass}
            >
              <option value="DNI">DNI</option>
              <option value="RUC">RUC</option>
              <option value="CE">{t.foreignResidentCard}</option>
              <option value="PASSPORT">{t.passport}</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              {t.documentNumber} *
            </label>
            <input
              required
              maxLength={20}
              value={form.document_number}
              onChange={(e) =>
                updateField("document_number", e.target.value)
              }
              placeholder="Ej. 12345678"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>{t.phone}</label>
            <input
              type="tel"
              maxLength={20}
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="Ej. 987654321"
              autoComplete="tel"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>{t.email}</label>
            <input
              type="email"
              maxLength={150}
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="Ej. juan@email.com"
              autoComplete="email"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>{t.address}</label>
            <input
              maxLength={250}
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              placeholder="Ej. Av. Los Olivos 123, Lima"
              autoComplete="street-address"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Condiciones financieras */}
      <section className={sectionClass}>
        <h3 className={sectionTitleClass}>Condiciones financieras</h3>

        <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              Moneda del crédito *
            </label>
            <select
              value={form.currency}
              onChange={(e) =>
                updateField("currency", e.target.value)
              }
              className={inputClass}
            >
              <option value="PEN">Soles (PEN)</option>
              <option value="USD">Dólares (USD)</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Límite de crédito *
            </label>
            <input
              type="number"
              required
              min="0"
              max="5000"
              step="0.01"
              value={form.credit_limit}
              onChange={(e) =>
                updateField("credit_limit", e.target.value)
              }
              placeholder="500.00"
              className={inputClass}
            />
            <p className="mt-2 text-xs text-muted">
              El límite máximo permitido es 5,000.
            </p>
          </div>

          <div>
            <label className={labelClass}>
              Tipo de tasa *
            </label>
            <select
              value={form.rate_type}
              onChange={(e) =>
                updateField("rate_type", e.target.value)
              }
              className={inputClass}
            >
              <option value="TNA">TNA (Tasa Nominal Anual)</option>
              <option value="TEA">TEA (Tasa Efectiva Anual)</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Tasa de interés (%) *
            </label>
            <input
              type="number"
              required
              min="0.000001"
              step="0.01"
              value={String(Number(form.rate_value) * 100)}
              onChange={(e) => {
                const value = e.target.value;
                updateField(
                  "rate_value",
                  value === "" ? "" : String(Number(value) / 100)
                );
              }}
              placeholder="24.00"
              className={inputClass}
            />
            <p className="mt-2 text-xs text-muted">
              Ingresa la tasa en porcentaje. Ejemplo: 24 equivale a 24 %.
            </p>
          </div>

          {form.rate_type === "TNA" && (
            <div>
              <label className={labelClass}>
                Capitalización *
              </label>
              <select
                value={form.capitalization_days}
                onChange={(e) =>
                  updateField("capitalization_days", e.target.value)
                }
                className={inputClass}
              >
                <option value="1">Diaria (1 día)</option>
                <option value="12">Mensual (12 meses)</option>
                <option value="360">Anual (360 días)</option>
              </select>
            </div>
          )}

          <div>
            <label className={labelClass}>
              Tasa de interés moratorio diario (%) *
            </label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={String(Number(form.daily_late_rate) * 100)}
              onChange={(e) => {
                const value = e.target.value;
                updateField(
                  "daily_late_rate",
                  value === "" ? "" : String(Number(value) / 100)
                );
              }}
              placeholder="0.10"
              className={inputClass}
            />
            <p className="mt-2 text-xs text-muted">
              Porcentaje diario aplicado por retraso en el pago.
            </p>
          </div>
        </div>
      </section>

      {/* Plazos y fechas */}
      <section className={sectionClass}>
        <h3 className={sectionTitleClass}>Plazos y fechas</h3>

        <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              Plazo máximo de financiamiento *
            </label>
            <select
              value={form.max_financing_months}
              onChange={(e) =>
                updateField("max_financing_months", e.target.value)
              }
              className={inputClass}
            >
              {Array.from({ length: 12 }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1} {index === 0 ? "mes" : "meses"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Días de gracia *
            </label>
            <input
              type="number"
              required
              min="0"
              max="30"
              step="1"
              value={form.grace_days}
              onChange={(e) =>
                updateField("grace_days", e.target.value)
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Tipo de período de gracia *
            </label>
            <select
              value={form.grace_type}
              onChange={(e) =>
                updateField("grace_type", e.target.value)
              }
              className={inputClass}
            >
              <option value="none">Ninguna</option>
              <option value="total">Total</option>
              <option value="partial">Parcial</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              Día de corte *
            </label>
            <input
              type="number"
              required
              min="1"
              max="31"
              step="1"
              value={form.cutoff_day}
              onChange={(e) =>
                updateField("cutoff_day", e.target.value)
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Días después del corte *
            </label>
            <input
              type="number"
              required
              min="1"
              max="30"
              step="1"
              value={form.days_after_cutoff}
              onChange={(e) =>
                updateField("days_after_cutoff", e.target.value)
              }
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* Acciones */}
      <div className="flex flex-col-reverse justify-end gap-3 border-t border-line pt-5 sm:flex-row">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-field disabled:opacity-50"
        >
          {t.cancel}
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-ink transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving
            ? t.saving
            : customer
              ? t.saveChanges
              : t.createCustomer}
        </button>
      </div>
    </form>
  );
}
