
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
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
  payment_day_of_month: string;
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
  payment_day_of_month: "5",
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
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [requirePasswordChange, setRequirePasswordChange] =
    useState(true);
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
        capitalization_days: String(
          customer.capitalization_days ?? 12
        ),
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
        payment_day_of_month: String(
          customer.payment_day_of_month ?? 5
        ),
      });
    } else {
      setForm(INITIAL_FORM);
      setTemporaryPassword("");
      setRequirePasswordChange(true);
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
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");

    // Datos personales
    const fullName = form.full_name.trim();
    const documentNumber = form.document_number.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const address = form.address.trim();

    if (fullName.length < 2 || fullName.length > 150) {
      setError("El nombre debe tener entre 2 y 150 caracteres.");
      return;
    }

    if (!/^[\p{L}\p{M}\s'.-]+$/u.test(fullName)) {
      setError("El nombre contiene caracteres no válidos.");
      return;
    }

    if (!["DNI", "RUC", "CE", "PASSPORT"].includes(form.document_type)) {
      setError("Selecciona un tipo de documento válido.");
      return;
    }

    if (
      form.document_type === "DNI" &&
      !/^\d{8}$/.test(documentNumber)
    ) {
      setError("El DNI debe contener exactamente 8 dígitos.");
      return;
    }

    if (
      form.document_type === "RUC" &&
      !/^\d{11}$/.test(documentNumber)
    ) {
      setError("El RUC debe contener exactamente 11 dígitos.");
      return;
    }

    if (
      ["CE", "PASSPORT"].includes(form.document_type) &&
      !/^[a-zA-Z0-9]{5,20}$/.test(documentNumber)
    ) {
      setError(
        "El documento debe tener entre 5 y 20 caracteres alfanuméricos."
      );
      return;
    }

    if (phone && !/^9\d{8}$/.test(phone)) {
      setError(
        "El teléfono debe contener 9 dígitos y comenzar con 9."
      );
      return;
    }

    // El correo es obligatorio al crear una cuenta.
    if (!customer && !email) {
      setError("El correo electrónico es obligatorio.");
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    if (email.length > 150) {
      setError("El correo no puede superar los 150 caracteres.");
      return;
    }

    if (address.length > 250) {
      setError("La dirección no puede superar los 250 caracteres.");
      return;
    }

    // Credenciales: solo al crear un cliente.
    if (!customer) {
      if (temporaryPassword.length < 8) {
        setError(
          "La contraseña temporal debe tener al menos 8 caracteres."
        );
        return;
      }

      if (temporaryPassword.length > 72) {
        setError(
          "La contraseña temporal no puede superar los 72 caracteres."
        );
        return;
      }
    }

    // Condiciones financieras
    const creditLimit = Number(form.credit_limit);
    const rateValue = Number(form.rate_value);
    const capitalizationDays = Number(form.capitalization_days);
    const graceDays = Number(form.grace_days);
    const dailyLateRate = Number(form.daily_late_rate);
    const maxFinancingMonths = Number(form.max_financing_months);
    const cutoffDay = Number(form.cutoff_day);
    const daysAfterCutoff = Number(form.days_after_cutoff);
    const paymentDayOfMonth = Number(form.payment_day_of_month);

    if (
      form.credit_limit.trim() === "" ||
      !Number.isFinite(creditLimit) ||
      creditLimit < 0 ||
      creditLimit > 5000
    ) {
      setError("El límite de crédito debe estar entre 0 y 5,000.");
      return;
    }

    if (
      form.rate_value.trim() === "" ||
      !Number.isFinite(rateValue) ||
      rateValue < 0
    ) {
      setError("La tasa de interés debe ser igual o mayor a 0%.");
      return;
    }

    if (
      form.rate_type === "TNA" &&
      ![1, 12, 360].includes(capitalizationDays)
    ) {
      setError("Selecciona una capitalización válida.");
      return;
    }

    if (
      form.grace_days.trim() === "" ||
      !Number.isInteger(graceDays) ||
      graceDays < 0 ||
      graceDays > 30
    ) {
      setError("Los días de gracia deben estar entre 0 y 30.");
      return;
    }

    if (
      form.daily_late_rate.trim() === "" ||
      !Number.isFinite(dailyLateRate) ||
      dailyLateRate < 0
    ) {
      setError(
        "La tasa moratoria diaria debe ser igual o mayor a 0%."
      );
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
      form.cutoff_day.trim() === "" ||
      !Number.isInteger(cutoffDay) ||
      cutoffDay < 1 ||
      cutoffDay > 31
    ) {
      setError("El día de corte debe estar entre 1 y 31.");
      return;
    }

    if (
      form.days_after_cutoff.trim() === "" ||
      !Number.isInteger(daysAfterCutoff) ||
      daysAfterCutoff < 1 ||
      daysAfterCutoff > 30
    ) {
      setError(
        "Los días después del corte deben estar entre 1 y 30."
      );
      return;
    }

    if (
      form.payment_day_of_month.trim() === "" ||
      !Number.isInteger(paymentDayOfMonth) ||
      paymentDayOfMonth < 1 ||
      paymentDayOfMonth > 31
    ) {
      setError("El día de pago debe estar entre 1 y 31.");
      return;
    }

    // Validación de opciones
    if (!["PEN", "USD"].includes(form.currency)) {
      setError("Selecciona una moneda válida.");
      return;
    }

    if (!["TNA", "TEA"].includes(form.rate_type)) {
      setError("Selecciona un tipo de tasa válido.");
      return;
    }

    if (!["none", "total", "partial"].includes(form.grace_type)) {
      setError("Selecciona un tipo de período de gracia válido.");
      return;
    }

    // Preparar información del cliente
    const payload = {
      full_name: fullName,
      document_type: form.document_type,
      document_number: documentNumber,
      phone: phone || null,
      email,
      address: address || null,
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
      payment_day_of_month: paymentDayOfMonth,
    };

    try {
      if (customer) {
        await onSubmit(payload);
      } else {
        await onSubmit({
          ...payload,
          store_id: storeId,
          temporary_password: temporaryPassword,
          require_password_change: requirePasswordChange,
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
      {/* Información personal */}
      <section className={sectionClass}>
        <h3 className={sectionTitleClass}>
          {t.personalInformation}
        </h3>

        <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={labelClass}>
              {t.fullName} *
            </label>

            <input
              required
              minLength={2}
              maxLength={150}
              value={form.full_name}
              onChange={(e) =>
                updateField("full_name", e.target.value)
              }
              placeholder={t.fullNamePlaceholder}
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
              onChange={(e) => {
                updateField("document_type", e.target.value);
                updateField("document_number", "");
              }}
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
              type="text"
              inputMode={
                form.document_type === "DNI" ||
                form.document_type === "RUC"
                  ? "numeric"
                  : "text"
              }
              maxLength={
                form.document_type === "DNI"
                  ? 8
                  : form.document_type === "RUC"
                    ? 11
                    : 20
              }
              value={form.document_number}
              onChange={(e) => {
                const value = e.target.value;

                if (
                  form.document_type === "DNI" &&
                  /^\d{0,8}$/.test(value)
                ) {
                  updateField("document_number", value);
                } else if (
                  form.document_type === "RUC" &&
                  /^\d{0,11}$/.test(value)
                ) {
                  updateField("document_number", value);
                } else if (
                  ["CE", "PASSPORT"].includes(form.document_type) &&
                  /^[a-zA-Z0-9]{0,20}$/.test(value)
                ) {
                  updateField("document_number", value);
                }
              }}
              placeholder={t.documentNumberPlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              {t.phone}
            </label>

            <input
              type="tel"
              inputMode="numeric"
              maxLength={9}
              value={form.phone}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "");

                if (value.length <= 9) {
                  updateField("phone", value);
                }
              }}
              placeholder={t.phonePlaceholder}
              autoComplete="tel"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              {t.email} {!customer && "*"}
            </label>

            <input
              required={!customer}
              type="email"
              maxLength={150}
              value={form.email}
              onChange={(e) =>
                updateField("email", e.target.value)
              }
              placeholder={t.emailPlaceholder}
              autoComplete="email"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>
              {t.address}
            </label>

            <input
              maxLength={250}
              value={form.address}
              onChange={(e) =>
                updateField("address", e.target.value)
              }
              placeholder={t.addressPlaceholder}
              autoComplete="street-address"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Credenciales de acceso: solo al crear */}
      {!customer && (
        <section className={sectionClass}>
          <h3 className={sectionTitleClass}>
            Credenciales de acceso
          </h3>

          <div className="space-y-4">
            <div>
              <label className={labelClass}>
                Contraseña temporal *
              </label>

              <input
                type="password"
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                value={temporaryPassword}
                onChange={(e) =>
                  setTemporaryPassword(e.target.value)
                }
                placeholder="Mínimo 8 caracteres"
                className={inputClass}
              />

              <p className="mt-2 text-xs text-muted">
                Esta contraseña será entregada al cliente para su primer inicio de sesión.
              </p>
            </div>

            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={requirePasswordChange}
                onChange={(e) =>
                  setRequirePasswordChange(e.target.checked)
                }
                className="mt-1 h-4 w-4 rounded border-line accent-primary"
              />

              <span className="text-sm text-ink">
                <span className="font-medium">
                  Exigir cambio de contraseña en el primer inicio de sesión
                </span>
                <span className="mt-1 block text-xs text-muted">
                  El cliente deberá establecer una nueva contraseña al ingresar por primera vez.
                </span>
              </span>
            </label>
          </div>
        </section>
      )}

      {/* Condiciones financieras */}
      <section className={sectionClass}>
        <h3 className={sectionTitleClass}>
          {t.financialConditions}
        </h3>

        <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              {t.creditCurrency} *
            </label>

            <select
              required
              value={form.currency}
              onChange={(e) =>
                updateField("currency", e.target.value)
              }
              className={inputClass}
            >
              <option value="PEN">{t.peruvianSoles}</option>
              <option value="USD">{t.usDollars}</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              {t.creditLimit} *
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
              {t.creditLimitHint}
            </p>
          </div>

          <div>
            <label className={labelClass}>
              {t.rateType} *
            </label>

            <select
              required
              value={form.rate_type}
              onChange={(e) =>
                updateField("rate_type", e.target.value)
              }
              className={inputClass}
            >
              <option value="TNA">{t.tna}</option>
              <option value="TEA">{t.tea}</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              {t.interestRate} *
            </label>

            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={
                form.rate_value === ""
                  ? ""
                  : String(Number(form.rate_value) * 100)
              }
              onChange={(e) => {
                const value = e.target.value;

                updateField(
                  "rate_value",
                  value === "" ? "" : String(Number(value) / 100)
                );
              }}
              placeholder="0.00"
              className={inputClass}
            />

            <p className="mt-2 text-xs text-muted">
              {t.interestRateHint}
            </p>
          </div>

          {form.rate_type === "TNA" && (
            <div>
              <label className={labelClass}>
                {t.capitalization} *
              </label>

              <select
                required
                value={form.capitalization_days}
                onChange={(e) =>
                  updateField("capitalization_days", e.target.value)
                }
                className={inputClass}
              >
                <option value="1">{t.dailyCapitalization}</option>
                <option value="12">{t.monthlyCapitalization}</option>
                <option value="360">{t.annualCapitalization}</option>
              </select>
            </div>
          )}

          <div>
            <label className={labelClass}>
              {t.dailyLateInterestRate} *
            </label>

            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={
                form.daily_late_rate === ""
                  ? ""
                  : String(Number(form.daily_late_rate) * 100)
              }
              onChange={(e) => {
                const value = e.target.value;

                updateField(
                  "daily_late_rate",
                  value === "" ? "" : String(Number(value) / 100)
                );
              }}
              placeholder="0.00"
              className={inputClass}
            />

            <p className="mt-2 text-xs text-muted">
              {t.dailyLateRateHint}
            </p>
          </div>
        </div>
      </section>

      {/* Plazos y fechas */}
      <section className={sectionClass}>
        <h3 className={sectionTitleClass}>
          {t.termsAndDates}
        </h3>

        <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
          <div>
            <label className={labelClass}>
              {t.maxFinancingTerm} *
            </label>

            <select
              required
              value={form.max_financing_months}
              onChange={(e) =>
                updateField("max_financing_months", e.target.value)
              }
              className={inputClass}
            >
              {Array.from({ length: 12 }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1}{" "}
                  {index === 0 ? t.month : t.months}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>
              {t.graceDays} *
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
              {t.gracePeriodType} *
            </label>

            <select
              required
              value={form.grace_type}
              onChange={(e) =>
                updateField("grace_type", e.target.value)
              }
              className={inputClass}
            >
              <option value="none">{t.noGracePeriod}</option>
              <option value="total">{t.totalGracePeriod}</option>
              <option value="partial">{t.partialGracePeriod}</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>
              {t.cutoffDay} *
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
              {t.daysAfterCutoff} *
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

          <div>
            <label className={labelClass}>
              Día de pago del mes *
            </label>

            <input
              type="number"
              required
              min="1"
              max="31"
              step="1"
              value={form.payment_day_of_month}
              onChange={(e) =>
                updateField("payment_day_of_month", e.target.value)
              }
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Mensaje de error */}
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
