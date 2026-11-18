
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
}

const INITIAL_FORM: CustomerFormData = {
  full_name: "",
  document_type: "DNI",
  document_number: "",
  phone: "",
  email: "",
  address: "",
  credit_limit: "0",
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

    if (!Number.isFinite(creditLimit) || creditLimit < 0) {
      setError(t.invalidCreditLimit);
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

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
        {/* Nombre completo */}
        <div className="md:col-span-2">
          <label className={labelClass}>
            {t.fullName} *
          </label>
          <input
            required
            maxLength={150}
            value={form.full_name}
            onChange={(e) => updateField("full_name", e.target.value)}
            placeholder="Ej. Juan Pérez García"
            autoComplete="name"
            className={inputClass}
          />
        </div>

        {/* Tipo de documento */}
        <div>
          <label className={labelClass}>
            {t.documentType} *
          </label>
          <select
            required
            value={form.document_type}
            onChange={(e) => updateField("document_type", e.target.value)}
            className={inputClass}
          >
            <option value="DNI">DNI</option>
            <option value="RUC">RUC</option>
            <option value="CE">{t.foreignResidentCard}</option>
            <option value="PASSPORT">{t.passport}</option>
          </select>
        </div>

        {/* Número de documento */}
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

        {/* Teléfono */}
        <div>
          <label className={labelClass}>
            {t.phone}
          </label>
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

        {/* Correo electrónico */}
        <div>
          <label className={labelClass}>
            {t.email}
          </label>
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

        {/* Dirección */}
        <div className="md:col-span-2">
          <label className={labelClass}>
            {t.address}
          </label>
          <input
            maxLength={250}
            value={form.address}
            onChange={(e) => updateField("address", e.target.value)}
            placeholder="Ej. Av. Los Olivos 123, Lima"
            autoComplete="street-address"
            className={inputClass}
          />
        </div>

        {/* Límite de crédito */}
        <div className="md:col-span-2">
          <label className={labelClass}>
            {t.creditLimit} (PEN) *
          </label>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            value={form.credit_limit}
            onChange={(e) =>
              updateField("credit_limit", e.target.value)
            }
            placeholder="0.00"
            className={inputClass}
          />
          <p className="mt-2 text-xs text-muted">
            {t.creditLimitHelp}
          </p>
        </div>
      </div>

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
