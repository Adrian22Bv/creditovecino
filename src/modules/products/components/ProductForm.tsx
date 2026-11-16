
"use client";

import { ArrowLeft, Save } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import type {
  Product,
  PurchaseMode,
} from "../types/product.types";

export interface ProductFormData {
  name: string;
  description: string;
  category: string;
  supplier: string;
  brand: string;
  unit: string;
  image_url: string;
  list_price: string;
  cash_price: string;
  purchase_mode: PurchaseMode;
}

interface ProductFormProps {
  onCancel: () => void;
  onSubmit: (formData: FormData) => void;
  isSubmitting?: boolean;
  initialData?: Product;
  isEditing?: boolean;
}

export default function ProductForm({
  onCancel,
  onSubmit,
  isSubmitting = false,
  initialData,
  isEditing = false,
}: ProductFormProps) {
  const { translations } = useI18n();
  const t = translations.products.form;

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
          {t.generalInformation}
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-text">
              {t.name} *
            </label>
            <input
              name="name"
              required
              maxLength={150}
              defaultValue={initialData?.name ?? ""}
              placeholder={t.namePlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t.category}
            </label>
            <input
              name="category"
              defaultValue={initialData?.category ?? ""}
              placeholder={t.categoryPlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t.brand}
            </label>
            <input
              name="brand"
              defaultValue={initialData?.brand ?? ""}
              placeholder={t.brandPlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t.supplier}
            </label>
            <input
              name="supplier"
              defaultValue={initialData?.supplier ?? ""}
              placeholder={t.supplierPlaceholder}
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t.unit}
            </label>
            <input
              name="unit"
              defaultValue={initialData?.unit ?? ""}
              placeholder={t.unitPlaceholder}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-text">
              {t.description}
            </label>
            <textarea
              name="description"
              rows={3}
              defaultValue={initialData?.description ?? ""}
              placeholder={t.descriptionPlaceholder}
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-text">
              {t.imageUrl}
            </label>
            <input
              name="image_url"
              type="url"
              defaultValue={initialData?.image_url ?? ""}
              placeholder={t.imageUrlPlaceholder}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-text">
          {t.pricingInformation}
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t.cashPrice} *
            </label>
            <input
              name="cash_price"
              type="number"
              required
              min="0"
              step="0.01"
              defaultValue={initialData?.cash_price ?? ""}
              placeholder="0.00"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              {t.creditPrice} *
            </label>
            <input
              name="list_price"
              type="number"
              required
              min="0"
              step="0.01"
              defaultValue={initialData?.list_price ?? ""}
              placeholder="0.00"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-text">
              {t.purchaseMode} *
            </label>
            <select
              name="purchase_mode"
              required
              defaultValue={initialData?.purchase_mode ?? "both"}
              className={inputClass}
            >
              <option value="cash">{t.cash}</option>
              <option value="credit">{t.credit}</option>
              <option value="both">{t.both}</option>
            </select>
          </div>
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
