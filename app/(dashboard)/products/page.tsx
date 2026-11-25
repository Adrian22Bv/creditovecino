
"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Image as ImageIcon,
  LoaderCircle,
  Package,
  RefreshCw,
  X,
  Trash2,
} from "lucide-react";

import {
  ProductsHeader,
  ProductsStats,
  ProductsFilters,
  ProductsTable,
  ProductForm,
  useProducts,
} from "@/src/modules/products";

import type {
  Product,
  CreateProductDTO,
  UpdateProductDTO,
} from "@/src/modules/products";

import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";
import { useI18n } from "@/src/shared/i18n";

type PageMode = "list" | "create" | "edit" | "view";

export default function ProductsPage() {
  const { translations } = useI18n();
  const t = translations.products;

  const [storeId, setStoreId] = useState("");
  const [storeLoading, setStoreLoading] = useState(true);
  const [storeError, setStoreError] = useState(false);

  const [mode, setMode] = useState<PageMode>("list");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [pendingStatusProduct, setPendingStatusProduct] =
    useState<Product | null>(null);
  const [isChangingStatus, setIsChangingStatus] = useState(false);

  const [pendingDeleteProduct, setPendingDeleteProduct] =
    useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    products,
    categories,
    stats,
    filters,
    isLoading,
    isSaving,
    error,
    setFilters,
    refresh,
    addProduct,
    editProduct,
    changeProductStatus,
    deleteProduct,
  } = useProducts(storeId);

  useEffect(() => {
    let mounted = true;

    async function loadStore() {
      try {
        const store = await getCurrentUserStore();

        if (mounted) {
          setStoreId(store.id);
        }
      } catch (error) {
        console.error("Error loading store:", error);

        if (mounted) {
          setStoreError(true);
        }
      } finally {
        if (mounted) {
          setStoreLoading(false);
        }
      }
    }

    void loadStore();

    return () => {
      mounted = false;
    };
  }, []);

  const closeForm = () => {
    setMode("list");
    setSelectedProduct(null);
  };

  const handleCreate = async (formData: FormData) => {
    const product: CreateProductDTO = {
      store_id: storeId,
      name: String(formData.get("name") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim() || null,
      category: String(formData.get("category") ?? "").trim() || null,
      supplier: String(formData.get("supplier") ?? "").trim() || null,
      brand: String(formData.get("brand") ?? "").trim() || null,
      unit: String(formData.get("unit") ?? "").trim() || null,
      image_url: String(formData.get("image_url") ?? "").trim() || null,
      cash_price: Number(formData.get("cash_price")),
      list_price: Number(formData.get("list_price")),
      purchase_mode: formData.get(
        "purchase_mode",
      ) as CreateProductDTO["purchase_mode"],
    };

    await addProduct(product);
    closeForm();
  };

  const handleEdit = async (formData: FormData) => {
    if (!selectedProduct) return;

    const updates: UpdateProductDTO = {
      name: String(formData.get("name") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim() || null,
      category: String(formData.get("category") ?? "").trim() || null,
      supplier: String(formData.get("supplier") ?? "").trim() || null,
      brand: String(formData.get("brand") ?? "").trim() || null,
      unit: String(formData.get("unit") ?? "").trim() || null,
      image_url: String(formData.get("image_url") ?? "").trim() || null,
      cash_price: Number(formData.get("cash_price")),
      list_price: Number(formData.get("list_price")),
      purchase_mode: formData.get(
        "purchase_mode",
      ) as CreateProductDTO["purchase_mode"],
    };

    await editProduct(selectedProduct.id, updates);
    closeForm();
  };

  const handleToggleStatus = (product: Product) => {
    setPendingStatusProduct(product);
  };

  const confirmStatusChange = async () => {
    if (!pendingStatusProduct || isChangingStatus) return;

    setIsChangingStatus(true);

    try {
      await changeProductStatus(
        pendingStatusProduct.id,
        !pendingStatusProduct.is_active,
      );

      setPendingStatusProduct(null);
    } finally {
      setIsChangingStatus(false);
    }
  };

  const handleDelete = (product: Product) => {
    setPendingDeleteProduct(product);
  };

  const confirmDelete = async () => {
    if (!pendingDeleteProduct || isDeleting) return;

    setIsDeleting(true);

    try {
      await deleteProduct(pendingDeleteProduct.id);
      setPendingDeleteProduct(null);
    } catch (error) {
      console.error("Error deleting product:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  if (storeLoading || (storeId && isLoading)) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted">{t.loading}</p>
      </div>
    );
  }

  if (storeError) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <AlertCircle className="size-9 text-danger" />
        <p className="font-semibold">{t.loadError}</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <RefreshCw className="size-4" />
          {t.retry}
        </button>
      </div>
    );
  }

  if (mode === "create" || mode === "edit") {
    return (
      <div className="pb-8">
        <button
          type="button"
          onClick={closeForm}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary-dark"
        >
          <ArrowLeft className="size-4" />
          {t.backToProducts}
        </button>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-ink">
            {mode === "create" ? t.newProduct : t.editProduct}
          </h1>
          <p className="mt-1 text-sm text-muted">{t.description}</p>
        </div>

        <ProductForm
          initialData={mode === "edit" ? selectedProduct ?? undefined : undefined}
          isEditing={mode === "edit"}
          isSubmitting={isSaving}
          onCancel={closeForm}
          onSubmit={mode === "create" ? handleCreate : handleEdit}
        />
      </div>
    );
  }

  if (mode === "view" && selectedProduct) {
    const detailItems: {
      label: string;
      value: string | number | null;
    }[] = [
      {
        label: t.form.category,
        value: selectedProduct.category,
      },
      {
        label: t.form.brand,
        value: selectedProduct.brand,
      },
      {
        label: t.form.supplier,
        value: selectedProduct.supplier,
      },
      {
        label: t.form.unit,
        value: selectedProduct.unit,
      },
      {
        label: t.table.cashPrice,
        value: `S/ ${selectedProduct.cash_price.toFixed(2)}`,
      },
      {
        label: t.table.creditPrice,
        value: `S/ ${selectedProduct.list_price.toFixed(2)}`,
      },
      {
        label: t.table.purchaseMode,
        value: selectedProduct.purchase_mode,
      },
      {
        label: t.table.status,
        value: selectedProduct.is_active ? t.active : t.inactive,
      },
    ];

    return (
      <div className="pb-8">
        <button
          type="button"
          onClick={closeForm}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary-dark"
        >
          <ArrowLeft className="size-4" />
          {t.backToProducts}
        </button>

        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line p-5 sm:p-6">
            <div>
              <h1 className="text-xl font-bold text-ink">
                {selectedProduct.name}
              </h1>
              <p className="mt-1 text-sm text-muted">{t.details}</p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-2 text-muted transition hover:bg-field"
              aria-label="Cerrar"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="grid gap-8 p-5 sm:grid-cols-[220px_1fr] sm:p-6">
            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted">
                {t.form.imageUrl}
              </p>

              <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-line bg-field">
                {selectedProduct.image_url ? (
                  <img
                    src={selectedProduct.image_url}
                    alt={selectedProduct.name}
                    className="h-full w-full object-contain p-3"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-muted">
                    <ImageIcon className="size-10" />
                    <span className="text-xs">Sin imagen</span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid content-start gap-6 sm:grid-cols-2">
              {detailItems.map((item) => (
                <div key={item.label}>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">
                    {item.label}
                  </p>
                  <p className="mt-1 font-medium text-ink">
                    {item.value || "—"}
                  </p>
                </div>
              ))}

              <div className="sm:col-span-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  {t.form.description}
                </p>
                <p className="mt-1 text-sm text-ink">
                  {selectedProduct.description || "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-8">
      <ProductsHeader onCreate={() => setMode("create")} />

      <ProductsStats stats={stats} />

      <ProductsFilters
        filters={filters}
        categories={categories}
        onFiltersChange={setFilters}
      />

      {error && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={refresh}
            className="font-semibold hover:underline"
          >
            {t.retry}
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
              <Package className="size-5" />
            </div>

            <div>
              <h2 className="font-semibold text-ink">{t.title}</h2>
              <p className="text-xs text-muted">
                {products.length} {t.totalProducts.toLowerCase()}
              </p>
            </div>
          </div>
        </div>

        <ProductsTable
          products={products}
          onView={(product) => {
            setSelectedProduct(product);
            setMode("view");
          }}
          onEdit={(product) => {
            setSelectedProduct(product);
            setMode("edit");
          }}
          onToggleStatus={handleToggleStatus}
          onDelete={handleDelete}
        />
      </section>

      {/* Modal para activar o desactivar */}
      {pendingStatusProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!isChangingStatus) {
              setPendingStatusProduct(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="status-modal-title"
            className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
              <AlertCircle className="size-6" />
            </div>

            <h2
              id="status-modal-title"
              className="text-lg font-bold text-ink"
            >
              {t.statusConfirmTitle}
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted">
              {pendingStatusProduct.is_active
                ? t.deactivateMessage
                : t.activateMessage}
            </p>

            <p className="mt-3 rounded-lg bg-field px-3 py-2 text-sm font-semibold text-ink">
              {pendingStatusProduct.name}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isChangingStatus}
                onClick={() => setPendingStatusProduct(null)}
                className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-text transition hover:bg-field disabled:opacity-50"
              >
                {t.cancel}
              </button>

              <button
                type="button"
                disabled={isChangingStatus}
                onClick={() => void confirmStatusChange()}
                className="inline-flex items-center gap-2 rounded-lg bg-danger px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isChangingStatus && (
                  <LoaderCircle className="size-4 animate-spin" />
                )}

                {isChangingStatus
                  ? t.processing
                  : pendingStatusProduct.is_active
                    ? t.deactivate
                    : t.activate}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para eliminar producto */}
      {pendingDeleteProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!isDeleting) {
              setPendingDeleteProduct(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            className="w-full max-w-md rounded-2xl border border-line bg-surface p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-danger/10 text-danger">
              <Trash2 className="size-6" />
            </div>

            <h2
              id="delete-modal-title"
              className="text-lg font-bold text-ink"
            >
              ¿Eliminar producto?
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted">
              Esta acción eliminará el producto de tu catálogo y, si corresponde,
              también su imagen almacenada. No podrás deshacer esta acción.
            </p>

            <p className="mt-3 rounded-lg bg-field px-3 py-2 text-sm font-semibold text-ink">
              {pendingDeleteProduct.name}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setPendingDeleteProduct(null)}
                className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-text transition hover:bg-field disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void confirmDelete()}
                className="inline-flex items-center gap-2 rounded-lg bg-danger px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting && (
                  <LoaderCircle className="size-4 animate-spin" />
                )}

                {isDeleting ? "Eliminando..." : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
