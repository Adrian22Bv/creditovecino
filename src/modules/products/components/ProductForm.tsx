
"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowLeft,
  Save,
  Link,
  ImagePlus,
  Upload,
  X,
} from "lucide-react";
import { useI18n } from "@/src/shared/i18n";
import { createClient } from "@/src/shared/supabase/client";

import type { Product } from "../types/product.types";

interface ProductFormProps {
  onCancel: () => void;
  onSubmit: (formData: FormData) => void | Promise<void>;
  isSubmitting?: boolean;
  initialData?: Product;
  isEditing?: boolean;
}

type ImageSource = "url" | "file";

const STORAGE_BUCKET = "products";

const normalizeValue = (value: unknown): string =>
  String(value ?? "").trim();

const normalizePrice = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const number = Number(value);
  return Number.isNaN(number) ? null : number;
};

function getStoragePathFromPublicUrl(
  imageUrl: string,
  bucket: string
): string | null {
  try {
    const url = new URL(imageUrl);
    const marker = `/storage/v1/object/public/${bucket}/`;
    const index = url.pathname.indexOf(marker);

    if (index === -1) return null;

    return decodeURIComponent(
      url.pathname.slice(index + marker.length)
    ) || null;
  } catch {
    return null;
  }
}

export default function ProductForm({
  onCancel,
  onSubmit,
  isSubmitting = false,
  initialData,
}: ProductFormProps) {
  const { translations } = useI18n();
  const t = translations.products.form;

  const originalImageUrl = initialData?.image_url ?? "";

  const [imageSource, setImageSource] = useState<ImageSource>("url");
  const [imageUrl, setImageUrl] = useState(originalImageUrl);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [imageRemoved, setImageRemoved] = useState(false);
  const [imageLocked, setImageLocked] = useState(
    Boolean(originalImageUrl)
  );

  const [showDeleteImageModal, setShowDeleteImageModal] =
    useState(false);

  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState("");
  const [isDirty, setIsDirty] = useState(false);

  const inputClass =
    "w-full rounded-lg border border-border bg-field px-4 py-2.5 text-sm text-text outline-none focus:border-primary";

  const currentPreview = imageRemoved
    ? ""
    : imageSource === "file"
      ? previewUrl || originalImageUrl
      : imageUrl;

  // Compara los campos normales con los valores originales.
  const hasFieldChanges = (form: HTMLFormElement): boolean => {
    const formData = new FormData(form);

    const textFields = [
      "name",
      "description",
      "category",
      "supplier",
      "brand",
      "unit",
    ] as const;

    const textChanges = textFields.some((field) => {
      const current = normalizeValue(formData.get(field));
      const original = normalizeValue(initialData?.[field]);

      return current !== original;
    });

    const cashPriceChanged =
      normalizePrice(formData.get("cash_price")) !==
      normalizePrice(initialData?.cash_price);

    const listPriceChanged =
      normalizePrice(formData.get("list_price")) !==
      normalizePrice(initialData?.list_price);

    const purchaseModeChanged =
      normalizeValue(formData.get("purchase_mode")) !==
      normalizeValue(initialData?.purchase_mode ?? "both");

    return (
      textChanges ||
      cashPriceChanged ||
      listPriceChanged ||
      purchaseModeChanged
    );
  };

  // Compara la imagen independientemente de si el campo está visible.
  const hasImageChanges = (): boolean => {
    if (selectedFile !== null) return true;

    if (imageRemoved) {
      return Boolean(originalImageUrl);
    }

    return (
      normalizeValue(imageUrl) !==
      normalizeValue(originalImageUrl)
    );
  };

  const updateDirtyState = (form: HTMLFormElement) => {
    setIsDirty(
      hasFieldChanges(form) || hasImageChanges()
    );
  };

  const handleFileChange = (file?: File) => {
    setImageError("");

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setImageError(t.invalidImageType);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError(t.imageTooLarge);
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setImageRemoved(false);
    setImageLocked(true);
    setIsDirty(true);
  };

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageUrl("");
    setSelectedFile(null);
    setPreviewUrl("");

    setImageRemoved(Boolean(originalImageUrl));
    setImageLocked(false);
    setImageSource("url");

    setImageError("");
    setShowDeleteImageModal(false);

    // Si el producto no tenía imagen originalmente,
    // eliminar una foto recién seleccionada vuelve al estado original.
    const form = document.querySelector<HTMLFormElement>(
      "#product-form"
    );

    if (form) {
      setIsDirty(
        hasFieldChanges(form) || Boolean(originalImageUrl)
      );
    }
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setImageError("");

    const form = event.currentTarget;

    const hasChanges =
      hasFieldChanges(form) || hasImageChanges();

    if (!hasChanges || isSubmitting || uploading) {
      setIsDirty(false);
      return;
    }

    const formData = new FormData(form);
    let uploadedFilePath: string | null = null;

    try {
      if (selectedFile) {
        setUploading(true);

        const supabase = createClient();

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          throw new Error(t.imageUploadError);
        }

        const extension =
          selectedFile.name.split(".").pop()?.toLowerCase() || "jpg";

        const filePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(filePath, selectedFile, {
            contentType: selectedFile.type,
            upsert: false,
          });

        if (uploadError) throw uploadError;

        uploadedFilePath = filePath;

        const { data } = supabase.storage
          .from(STORAGE_BUCKET)
          .getPublicUrl(filePath);

        formData.set("image_url", data.publicUrl);
      } else if (imageRemoved) {
        formData.set("image_url", "");
      } else {
        formData.set("image_url", imageUrl.trim());
      }

      const newImageUrl = normalizeValue(
        formData.get("image_url")
      );

      // Guardamos el producto.
      await onSubmit(formData);

      // Si cambió o se eliminó la imagen anterior,
      // intentamos borrarla de Storage.
      if (
        originalImageUrl &&
        originalImageUrl !== newImageUrl
      ) {
        const storagePath = getStoragePathFromPublicUrl(
          originalImageUrl,
          STORAGE_BUCKET
        );

        if (storagePath) {
          const supabase = createClient();

          const { error: deleteError } = await supabase.storage
            .from(STORAGE_BUCKET)
            .remove([storagePath]);

          if (deleteError) {
            console.error(
              "Error eliminando imagen de Storage:",
              deleteError
            );

            setImageError(t.imageStorageDeleteError);
          }
        }
      }

      setIsDirty(false);
    } catch (error) {
      console.error("Error processing product image:", error);

      // Si el guardado falla, limpiamos la imagen recién subida.
      if (uploadedFilePath) {
        const supabase = createClient();

        const { error: cleanupError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .remove([uploadedFilePath]);

        if (cleanupError) {
          console.error(
            "Error limpiando imagen nueva:",
            cleanupError
          );
        }
      }

      setImageError(
        error instanceof Error
          ? error.message
          : t.imageUploadError
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <form
        id="product-form"
        onSubmit={handleSubmit}
        onChange={(event) => {
          updateDirtyState(event.currentTarget);
        }}
        className="space-y-6"
      >
        {/* Información general */}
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

            {/* Imagen */}
            <div className="md:col-span-2">
              <label className="mb-3 block text-sm font-medium text-text">
                {t.imageUrl}
              </label>

              {!imageLocked && (
                <>
                  <div className="mb-4 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setImageSource("url");
                        setImageError("");
                      }}
                      className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                        imageSource === "url"
                          ? "border-primary bg-primary/10 text-primary-dark"
                          : "border-border text-secondary hover:bg-field"
                      }`}
                    >
                      <Link size={17} />
                      {t.imageFromUrl}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setImageSource("file");
                        setImageError("");
                      }}
                      className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                        imageSource === "file"
                          ? "border-primary bg-primary/10 text-primary-dark"
                          : "border-border text-secondary hover:bg-field"
                      }`}
                    >
                      <ImagePlus size={17} />
                      {t.imageFromFile}
                    </button>
                  </div>

                  {imageSource === "url" ? (
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(event) => {
                        const value = event.target.value;

                        setImageUrl(value);
                        setImageRemoved(false);
                        setImageError("");

                        const form = event.currentTarget.form;

                        if (form) updateDirtyState(form);
                      }}
                      onBlur={() => {
                        if (imageUrl.trim()) {
                          setImageLocked(true);
                        }
                      }}
                      placeholder={t.imageUrlPlaceholder}
                      className={inputClass}
                    />
                  ) : (
                    <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-field px-5 py-8 text-center transition hover:border-primary">
                      <Upload className="mb-3 size-8 text-primary" />

                      <span className="text-sm font-semibold text-text">
                        {t.selectImage}
                      </span>

                      <span className="mt-1 text-xs text-secondary">
                        {t.imageRequirements}
                      </span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(event) => {
                          handleFileChange(
                            event.target.files?.[0]
                          );
                        }}
                      />
                    </label>
                  )}
                </>
              )}

              {currentPreview && (
                <div className="relative mt-4 w-fit">
                  <img
                    src={currentPreview}
                    alt={t.imagePreviewAlt}
                    className="size-36 rounded-xl border border-border bg-field object-contain p-2"
                    onError={() => {
                      setImageError(t.imageLoadError);
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowDeleteImageModal(true)}
                    className="absolute -right-2 -top-2 rounded-full bg-danger p-1.5 text-white shadow transition hover:opacity-80"
                    aria-label={t.deleteImageConfirm}
                  >
                    <X size={15} />
                  </button>
                </div>
              )}

              {imageError && (
                <p className="mt-2 text-sm text-danger">
                  {imageError}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Precios */}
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

        {/* Botones */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting || uploading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-secondary transition hover:bg-field disabled:opacity-50"
          >
            <ArrowLeft size={17} />
            {t.cancel}
          </button>

          <button
            type="submit"
            disabled={isSubmitting || uploading || !isDirty}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={17} />

            {uploading
              ? t.uploadingImage
              : isSubmitting
                ? t.saving
                : t.save}
          </button>
        </div>
      </form>

      {/* Confirmación para eliminar imagen */}
      {showDeleteImageModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowDeleteImageModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-image-title"
            className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-danger/10 text-danger">
                <X size={22} />
              </div>

              <h3
                id="delete-image-title"
                className="text-lg font-semibold text-text"
              >
                {t.deleteImageTitle}
              </h3>
            </div>

            <p className="mb-6 text-sm text-secondary">
              {t.deleteImageConfirmation}
            </p>

            <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowDeleteImageModal(false)}
                className="rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-secondary transition hover:bg-field"
              >
                {t.deleteImageCancel}
              </button>

              <button
                type="button"
                onClick={handleRemoveImage}
                className="rounded-lg bg-danger px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
              >
                {t.deleteImageConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
