"use client";

import { useState } from "react";
import {
  ArrowLeft,
  LoaderCircle,
  Package,
} from "lucide-react";

import {
  ProductsHeader,
  ProductsStats,
  ProductsFilters,
  ProductsTable,
  ProductForm,
} from "@/src/modules/products";

import type {
  Product,
  CreateProductDTO,
  UpdateProductDTO,
} from "@/src/modules/products";

import { useAdminProducts } from "@/src/modules/admin/hooks/useAdminProducts";
import { useI18n } from "@/src/shared/i18n";

type PageMode = "list" | "create" | "edit";

export default function AdminProductsPage() {
  const { translations } = useI18n();
  const t = translations.products;

  const [storeId, setStoreId] = useState("all");
  const [mode, setMode] = useState<PageMode>("list");
  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const {
    products,
    categories,
    stores,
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
  } = useAdminProducts(storeId);

  const closeForm = () => {
    setMode("list");
    setSelectedProduct(null);
  };

  const handleCreate = async (formData: FormData) => {
    if (storeId === "all") {
      alert(t.selectStoreFirst);
      return;
    }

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
        "purchase_mode"
      ) as CreateProductDTO["purchase_mode"],
    };

    try {
      await addProduct(product);
      closeForm();
    } catch (err) {
      console.error(err);
      alert(t.createError);
    }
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
        "purchase_mode"
      ) as CreateProductDTO["purchase_mode"],
    };

    try {
      await editProduct(selectedProduct.id, updates);
      closeForm();
    } catch (err) {
      console.error(err);
      alert(t.updateError);
    }
  };

  const handleToggleStatus = async (product: Product) => {
    const action = product.is_active
      ? t.deactivate
      : t.activate;

    if (!window.confirm(t.confirmStatus.replace("{action}", action).replace("{name}", product.name))) {
      return;
    }

    try {
      await changeProductStatus(product.id, !product.is_active);
    } catch (err) {
      console.error(err);
      alert(t.statusError);
    }
  };

  const handleDelete = async (product: Product) => {
    if (
      !window.confirm(
        t.confirmDelete.replace("{name}", product.name)
      )
    ) {
      return;
    }

    try {
      await deleteProduct(product.id);
    } catch (err) {
      console.error(err);
      alert(t.deleteError);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm text-secondary">{t.loading}</p>
      </div>
    );
  }

  if (mode === "create" || mode === "edit") {
    return (
      <div className="pb-8">
        <button
          type="button"
          onClick={closeForm}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-primary"
        >
          <ArrowLeft size={17} />
          {t.backToCatalog}
        </button>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-text">
            {mode === "create" ? t.newProduct : t.editProduct}
          </h1>
          <p className="mt-1 text-sm text-secondary">
            {t.productFormDescription}
          </p>
        </div>

        {mode === "create" && (
          <div className="mb-5 max-w-md">
            <label className="mb-2 block text-sm font-medium text-text">
              {t.store}
            </label>
            <select
              value={storeId}
              onChange={(event) => setStoreId(event.target.value)}
              className="w-full rounded-lg border border-border bg-field px-4 py-2.5 text-sm text-text outline-none focus:border-primary"
            >
              <option value="all">{t.selectStore}</option>
              {stores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <ProductForm
          initialData={
            mode === "edit" ? selectedProduct ?? undefined : undefined
          }
          isEditing={mode === "edit"}
          isSubmitting={isSaving}
          onCancel={closeForm}
          onSubmit={mode === "create" ? handleCreate : handleEdit}
        />
      </div>
    );
  }

  return (
    <div className="pb-8">
      <ProductsHeader
        onCreate={() => {
          setStoreId("all");
          setMode("create");
        }}
      />

      <ProductsStats stats={stats} />

      <div className="mb-5">
        <label className="mb-2 block text-sm font-medium text-text">
          {t.filterByStore}
        </label>
        <select
          value={storeId}
          onChange={(event) => setStoreId(event.target.value)}
          className="w-full max-w-sm rounded-lg border border-border bg-field px-4 py-2.5 text-sm text-text outline-none focus:border-primary"
        >
          <option value="all">{t.allStores}</option>
          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name}
            </option>
          ))}
        </select>
      </div>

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

      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Package size={20} />
          </div>
          <div>
            <h2 className="font-semibold text-text">
              {t.globalCatalog}
            </h2>
            <p className="text-xs text-secondary">
              {t.productsFound.replace(
                "{count}",
                String(products.length)
              )}
            </p>
          </div>
        </div>

        <ProductsTable
          products={products}
          onView={(product) => {
            const storeName = stores.find(
              (store) => store.id === product.store_id
            )?.name;

            alert(
              `${t.product}: ${product.name}\n${t.store}: ${storeName ?? t.unknownStore}\n${t.cashPrice}: S/ ${product.cash_price.toFixed(2)}\n${t.creditPrice}: S/ ${product.list_price.toFixed(2)}`
            );
          }}
          onEdit={(product) => {
            setSelectedProduct(product);
            setMode("edit");
          }}
          onToggleStatus={handleToggleStatus}
          onDelete={handleDelete}
        />
      </section>
    </div>
  );
}
