
"use client";

import { ArrowLeft, Save } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";

export interface StoreFormData {
  name: string;
  type: string;
  ruc: string;
  phone: string;
  address: string;
  fullName: string;
}

interface StoreFormProps {
  onCancel: () => void;
  onSubmit: (formData: FormData) => void;
  isSubmitting?: boolean;
  initialData?: StoreFormData;
  isEditing?: boolean;
}

export default function StoreForm({
  onCancel,
  onSubmit,
  isSubmitting = false,
  initialData,
  isEditing = false,
}: StoreFormProps) {
  const { translations } = useI18n();
  const t = translations.stores;

  const inputClass =
    "w-full rounded-lg border border-border bg-field px-4 py-2.5 text-sm text-text outline-none focus:border-primary";

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(new FormData(event.currentTarget));
      }}
      className="space-y-6"
    >
      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-text">
          {t.businessInformation}
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t.businessName} *
            </label>
            <input
              name="name"
              required
              defaultValue={initialData?.name ?? ""}
              placeholder={t.businessNamePlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t.businessType} *
            </label>
            <select
              name="type"
              required
              defaultValue={initialData?.type ?? ""}
              className={inputClass}
            >
              <option value="" disabled>{t.selectType}</option>
              <option value="Grocery">{t.grocery}</option>
              <option value="Minimarket">{t.minimarket}</option>
              <option value="Pharmacy">{t.pharmacy}</option>
              <option value="Other">{t.other}</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t.ruc} *
            </label>
            <input
              name="ruc"
              type="text"
              required
              maxLength={11}
              minLength={11}
              inputMode="numeric"
              pattern="[0-9]{11}"
              defaultValue={initialData?.ruc ?? ""}
              onChange={(event) => {
                event.target.value = event.target.value
                  .replace(/\D/g, "")
                  .slice(0, 11);
              }}
              placeholder={t.rucPlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t.phone} *
            </label>
            <input
              name="phone"
              type="tel"
              required
              maxLength={9}
              minLength={9}
              inputMode="numeric"
              pattern="[0-9]{9}"
              defaultValue={initialData?.phone ?? ""}
              onChange={(event) => {
                event.target.value = event.target.value
                  .replace(/\D/g, "")
                  .slice(0, 9);
              }}
              placeholder={t.phonePlaceholder}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-text">
              {t.address} *
            </label>
            <input
              name="address"
              required
              defaultValue={initialData?.address ?? ""}
              placeholder={t.addressPlaceholder}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-text">
          {t.administratorCredentials}
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-text">
              {t.administratorName} *
            </label>
            <input
              name="fullName"
              required
              defaultValue={initialData?.fullName ?? ""}
              placeholder={t.administratorNamePlaceholder}
              autoComplete="name"
              className={inputClass}
            />
          </div>

          {!isEditing && (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium text-text">
                  {t.username} *
                </label>
                <input
                  name="username"
                  required
                  placeholder={t.usernamePlaceholder}
                  autoComplete="username"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-text">
                  {t.email} *
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder={t.emailPlaceholder}
                  autoComplete="email"
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-text">
                  {t.temporaryPassword} *
                </label>
                <input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder={t.passwordPlaceholder}
                  className={inputClass}
                />
              </div>

              <label className="mt-1 flex items-start gap-3 text-sm text-secondary md:col-span-2">
                <input
                  type="checkbox"
                  name="requirePasswordChange"
                  defaultChecked
                  className="mt-0.5 size-4 accent-primary"
                />
                <span>{t.requirePasswordChange}</span>
              </label>
            </>
          )}

          {isEditing && (
            <p className="text-xs text-secondary md:col-span-2">
              {t.editCredentialsNote}
            </p>
          )}
        </div>
      </section>

      <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-secondary transition hover:bg-field disabled:opacity-50"
        >
          <ArrowLeft size={17} />
          {t.cancel}
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={17} />
          {isSubmitting ? t.saving : t.save}
        </button>
      </div>
    </form>
  );
}
