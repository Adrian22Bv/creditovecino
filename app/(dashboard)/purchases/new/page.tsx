
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
  Wallet,
  CreditCard,
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
} from "lucide-react";

import { useProducts, type Product } from "@/src/modules/products";
import { useCustomers } from "@/src/modules/customers";
import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";
import { useI18n } from "@/src/shared/i18n";

interface CartItem {
  product: Product;
  quantity: number;
}

export default function NewPurchasePage() {
  const router = useRouter();
  const { translations } = useI18n();
  const t = translations.purchases.newPage;

  const [storeId, setStoreId] = useState("");
  const [storeLoading, setStoreLoading] = useState(true);
  const [storeError, setStoreError] = useState(false);

  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [purchaseModality, setPurchaseModality] = useState<
    "cash" | "credit" | null
  >(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);

  const {
    products,
    isLoading: productsLoading,
    error: productsError,
  } = useProducts(storeId);

  const {
    customers,
    isLoading: customersLoading,
    error: customersError,
  } = useCustomers(storeId);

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

  const activeProducts = products.filter(
    (product) => product.is_active
  );

  const selectedCustomer = customers.find(
    (customer) => customer.id === selectedCustomerId
  );

  const availableProducts = activeProducts.filter((product) => {
    if (!purchaseModality) return false;

    const matchesModality =
      product.purchase_mode === "both" ||
      product.purchase_mode === purchaseModality;

    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    return matchesModality && matchesSearch;
  });

  const getProductPrice = (product: Product) => {
    return purchaseModality === "cash"
      ? product.cash_price
      : product.list_price;
  };

  const currency = selectedCustomer?.currency ?? "PEN";

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency,
    }).format(amount);
  };

  const total = cart.reduce((sum, item) => {
    return sum + getProductPrice(item.product) * item.quantity;
  }, 0);

  const addProduct = (product: Product) => {
    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) => item.product.id === product.id
      );

      if (existingItem) {
        return currentCart.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentCart, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) return;

    setCart((currentCart) =>
      currentCart.map((item) =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const removeProduct = (productId: string) => {
    setCart((currentCart) =>
      currentCart.filter(
        (item) => item.product.id !== productId
      )
    );
  };

  const changeModality = (modality: "cash" | "credit") => {
    if (purchaseModality !== modality) {
      setCart([]);
      setPurchaseModality(modality);
    }
  };

  if (storeLoading || (storeId && (productsLoading || customersLoading))) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted">
          {t.loadingInformation}
        </p>
      </div>
    );
  }

  if (storeError || productsError || customersError) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <AlertCircle className="size-9 text-danger" />

        <p className="font-semibold text-ink">
          {t.loadError}
        </p>

        <button
          type="button"
          onClick={() => router.push("/purchases")}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          {t.backToPurchases}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Encabezado */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => router.push("/purchases")}
          className="flex size-10 items-center justify-center rounded-xl border border-line bg-surface text-muted transition hover:bg-surface-hover hover:text-ink"
        >
          <ArrowLeft className="size-5" />
        </button>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {t.description}
          </p>
        </div>
      </div>

      {/* Selección del cliente */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="font-semibold text-ink">
          {t.customerSection}
        </h2>

        <p className="mt-1 text-sm text-muted">
          {t.customerDescription}
        </p>

        <div className="mt-4">
          <label
            htmlFor="customer"
            className="mb-2 block text-sm font-medium text-ink"
          >
            {t.selectCustomer}
          </label>

          <select
            id="customer"
            value={selectedCustomerId}
            onChange={(event) =>
              setSelectedCustomerId(event.target.value)
            }
            className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none transition focus:border-primary"
          >
            <option value="">
              {t.selectCustomerPlaceholder}
            </option>

            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.full_name} - {customer.document_number}
              </option>
            ))}
          </select>
        </div>

        {selectedCustomer && (
          <div className="mt-4 rounded-xl border border-line bg-surface-hover p-4">
            <p className="text-sm font-semibold text-ink">
              {selectedCustomer.full_name}
            </p>

            <div className="mt-2 grid gap-2 text-sm text-muted sm:grid-cols-2">
              <p>
                {t.document}: {selectedCustomer.document_number}
              </p>
              <p>
                {t.phone}: {selectedCustomer.phone || t.notAvailable}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Modalidad de compra */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="font-semibold text-ink">
          {t.modalitySection}
        </h2>

        <p className="mt-1 text-sm text-muted">
          {t.modalityDescription}
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => changeModality("cash")}
            aria-pressed={purchaseModality === "cash"}
            className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${
              purchaseModality === "cash"
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "border-line hover:bg-surface-hover"
            }`}
          >
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-hover text-primary">
              <Wallet className="size-5" />
            </div>

            <div>
              <p className="font-semibold text-ink">{t.cash}</p>
              <p className="mt-1 text-sm text-muted">
                {t.cashDescription}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => changeModality("credit")}
            aria-pressed={purchaseModality === "credit"}
            className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${
              purchaseModality === "credit"
                ? "border-primary bg-primary/5 ring-1 ring-primary"
                : "border-line hover:bg-surface-hover"
            }`}
          >
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-hover text-primary">
              <CreditCard className="size-5" />
            </div>

            <div>
              <p className="font-semibold text-ink">{t.credit}</p>
              <p className="mt-1 text-sm text-muted">
                {t.creditDescription}
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Catálogo de productos */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div>
          <h2 className="font-semibold text-ink">
            {t.productsSection}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {t.productsDescription}
          </p>
        </div>

        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={t.searchProductsPlaceholder}
            disabled={!purchaseModality}
            className="w-full rounded-xl border border-line bg-surface py-3 pl-10 pr-4 text-sm text-ink outline-none transition placeholder:text-muted focus:border-primary disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        {!purchaseModality ? (
          <p className="mt-5 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
            {t.modalityDescription}
          </p>
        ) : availableProducts.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
            {searchTerm
              ? t.noProductsFound
              : t.noProductsAvailable}
          </p>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {availableProducts.map((product) => {
              const price = getProductPrice(product);

              return (
                <div
                  key={product.id}
                  className="flex flex-col rounded-xl border border-line p-4"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-ink">
                      {product.name}
                    </p>

                    {product.category && (
                      <p className="mt-1 text-xs text-muted">
                        {product.category}
                      </p>
                    )}

                    <p className="mt-3 text-lg font-bold text-ink">
                      {formatCurrency(price)}
                    </p>

                    {product.unit && (
                      <p className="text-xs text-muted">
                        / {product.unit}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => addProduct(product)}
                    className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    <Plus className="size-4" />
                    {t.addProduct}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Carrito */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <ShoppingBag className="size-5 text-primary" />
          <h2 className="font-semibold text-ink">
            {t.cartSection}
          </h2>
          <span className="rounded-full bg-surface-hover px-2 py-0.5 text-xs font-medium text-muted">
            {cart.length}
          </span>
        </div>

        {cart.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">
            {t.emptyCart}
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {cart.map((item) => {
              const price = getProductPrice(item.product);
              const subtotal = price * item.quantity;

              return (
                <div
                  key={item.product.id}
                  className="flex flex-col gap-3 rounded-xl border border-line p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">
                      {item.product.name}
                    </p>

                    <p className="mt-1 text-sm text-muted">
                      {formatCurrency(price)} × {item.quantity}
                    </p>

                    <p className="mt-1 font-semibold text-ink">
                      {formatCurrency(subtotal)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.quantity - 1
                          )
                        }
                        disabled={item.quantity <= 1}
                        className="flex size-9 items-center justify-center rounded-lg border border-line text-muted transition hover:bg-surface-hover disabled:opacity-40"
                        aria-label={t.quantity}
                      >
                        <Minus className="size-4" />
                      </button>

                      <span className="min-w-6 text-center text-sm font-semibold text-ink">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.product.id,
                            item.quantity + 1
                          )
                        }
                        className="flex size-9 items-center justify-center rounded-lg border border-line text-muted transition hover:bg-surface-hover"
                        aria-label={t.quantity}
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeProduct(item.product.id)}
                      className="flex size-9 items-center justify-center rounded-lg text-danger transition hover:bg-danger/10"
                      aria-label={t.removeProduct}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            <div className="flex items-center justify-between border-t border-line pt-4">
              <span className="font-semibold text-ink">
                {t.total}
              </span>

              <span className="text-2xl font-bold text-ink">
                {formatCurrency(total)}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Información cargada */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h2 className="font-semibold text-ink">
          {t.loadedInformation}
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-line p-4">
            <p className="text-sm text-muted">
              {t.availableCustomers}
            </p>
            <p className="mt-1 text-2xl font-bold text-ink">
              {customers.length}
            </p>
          </div>

          <div className="rounded-xl border border-line p-4">
            <p className="text-sm text-muted">
              {t.activeProducts}
            </p>
            <p className="mt-1 text-2xl font-bold text-ink">
              {activeProducts.length}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
