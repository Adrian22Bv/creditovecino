
"use client";

import { useEffect, useState } from "react";
import { Save, Store } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import {
  getStoreSettings,
  updateStoreSettings,
  type StoreSettings,
} from "../services/storeSettingsService";

export default function StoreSettingsForm() {
  const { translations } = useI18n();
  const t = translations.settings;

  const [store, setStore] = useState<StoreSettings | null>(null);

  const [form, setForm] = useState({
    name: "",
    ruc: "",
    type: "",
    phone: "",
    address: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadSettings() {
      try {
        const data = await getStoreSettings();

        if (!isMounted) return;

        setStore(data);
        setForm({
          name: data.name,
          ruc: data.ruc,
          type: data.type,
          phone: data.phone ?? "",
          address: data.address ?? "",
        });
      } catch {
        if (isMounted) {
          setError(t.loadError);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadSettings();

    return () => {
      isMounted = false;
    };
  }, [t.loadError]);

  const handleChange = (
    field: keyof typeof form,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!store) return;

    setIsSaving(true);
    setMessage("");
    setError("");

    try {
      const updatedSettings = {
        name: form.name.trim(),
        ruc: form.ruc.trim(),
        type: form.type.trim(),
        phone: form.phone.trim() || null,
        address: form.address.trim() || null,
      };

      await updateStoreSettings(store.id, updatedSettings);

      setStore((current) =>
        current
          ? {
              ...current,
              ...updatedSettings,
            }
          : current
      );

      window.dispatchEvent(
        new CustomEvent("store-updated", {
          detail: {
            name: updatedSettings.name,
          },
        })
      );

      setMessage(t.success);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t.saveError
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <p className="text-sm text-muted">
        {t.loading}
      </p>
    );
  }

  if (!store) {
    return (
      <p className="text-sm text-danger">
        {error || t.loadError}
      </p>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none transition focus:border-primary";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6"
    >
      <div className="mb-6 flex items-center gap-3">
        <div className="grid size-11 place-items-center rounded-xl bg-canvas text-primary-dark">
          <Store className="size-5" />
        </div>

        <div>
          <h2 className="font-semibold text-ink">
            {t.storeInformation}
          </h2>
          <p className="text-sm text-muted">
            {t.storeDescription}
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium">
            {t.name}
          </span>
          <input
            required
            maxLength={100}
            className={inputClass}
            value={form.name}
            onChange={(e) =>
              handleChange("name", e.target.value)
            }
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium">
            {t.ruc}
          </span>
          <input
            required
            maxLength={11}
            inputMode="numeric"
            pattern="[0-9]{11}"
            title="El RUC debe tener 11 dígitos."
            className={inputClass}
            value={form.ruc}
            onChange={(e) =>
              handleChange("ruc", e.target.value)
            }
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium">
            {t.type}
          </span>
          <input
            required
            maxLength={80}
            className={inputClass}
            value={form.type}
            onChange={(e) =>
              handleChange("type", e.target.value)
            }
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium">
            {t.phone}
          </span>
          <input
            type="tel"
            maxLength={20}
            className={inputClass}
            value={form.phone}
            onChange={(e) =>
              handleChange("phone", e.target.value)
            }
          />
        </label>

        <label className="space-y-2 sm:col-span-2">
          <span className="text-sm font-medium">
            {t.address}
          </span>
          <input
            maxLength={200}
            className={inputClass}
            value={form.address}
            onChange={(e) =>
              handleChange("address", e.target.value)
            }
          />
        </label>
      </div>

      {message && (
        <p className="mt-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
          {message}
        </p>
      )}

      {error && (
        <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="size-4" />
          {isSaving ? t.saving : t.save}
        </button>
      </div>
    </form>
  );
}
