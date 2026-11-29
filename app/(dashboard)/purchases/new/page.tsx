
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
import { createPurchase } from "@/src/modules/purchases";
import type { Customer } from "@/src/modules/customers/types/customer.types";
interface CartItem {
  product: Product;
  quantity: number;
}

interface InstallmentPreview {
  number: number;
  dueDate: string;
  initialBalance: number;
  amortization: number;
  interest: number;
  amount: number;
  endingBalance: number;
}

interface InstallmentCalculation {
  tea: number;
  tem: number;
  graceInterest: number;
  initialDebt: number;
  monthlyPayment: number;
  totalInterest: number;
  totalToPay: number;
  firstDueDate: string;
  installments: InstallmentPreview[];
}

const roundMoney = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const formatDateISO = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getLastDay = (year: number, month: number) =>
  new Date(year, month + 1, 0).getDate();

const addMonthsClamped = (date: Date, months: number) => {
  const target = new Date(
    date.getFullYear(),
    date.getMonth() + months,
    1
  );

  target.setDate(
    Math.min(date.getDate(), getLastDay(target.getFullYear(), target.getMonth()))
  );

  return target;
};

const getCommercialDays = (start: Date, end: Date) => {
  return (
    (end.getFullYear() - start.getFullYear()) * 360 +
    (end.getMonth() - start.getMonth()) * 30 +
    (Math.min(end.getDate(), 30) - Math.min(start.getDate(), 30))
  );
};

const calculateInstallmentPreview = (
  customer: Customer,
  total: number,
  months: number
): InstallmentCalculation | null => {
  if (
    total <= 0 ||
    months < 1 ||
    months > customer.max_financing_months ||
    customer.rate_value <= 0
  ) {
    return null;
  }

  // Convertir TNA a TEA cuando corresponda.
  const tea =
    customer.rate_type === "TEA"
      ? customer.rate_value
      : Math.pow(
          1 + customer.rate_value / (360 / customer.capitalization_days),
          360 / customer.capitalization_days
        ) - 1;

  // Convertir TEA a TEM.
  const tem = Math.pow(1 + tea, 30 / 360) - 1;

  // Fecha local de compra.
  const purchaseDate = new Date();
  purchaseDate.setHours(0, 0, 0, 0);

  const paymentDay = customer.payment_day_of_month;

  let firstDueDate: Date;

  if (purchaseDate.getDate() < paymentDay) {
    firstDueDate = new Date(
      purchaseDate.getFullYear(),
      purchaseDate.getMonth(),
      Math.min(
        paymentDay,
        getLastDay(purchaseDate.getFullYear(), purchaseDate.getMonth())
      )
    );
  } else {
    const nextMonth = new Date(
      purchaseDate.getFullYear(),
      purchaseDate.getMonth() + 1,
      1
    );

    firstDueDate = new Date(
      nextMonth.getFullYear(),
      nextMonth.getMonth(),
      Math.min(
        paymentDay,
        getLastDay(nextMonth.getFullYear(), nextMonth.getMonth())
      )
    );
  }

  const days = getCommercialDays(purchaseDate, firstDueDate);

  if (days <= 0) return null;

  const graceInterest =
  months === 1
    ? 0
    : roundMoney(
        total * (Math.pow(1 + tea, days / 360) - 1)
      );

  const initialDebt =
    customer.grace_type === "total"
      ? roundMoney(total + graceInterest)
      : total;

  const monthlyPayment =
  months === 1
    ? initialDebt
    : tem === 0
      ? roundMoney(initialDebt / months)
      : roundMoney(
          (initialDebt * tem) / (1 - Math.pow(1 + tem, -months))
        );

  let balance = initialDebt;
  let totalInterest = 0;

  const installments: InstallmentPreview[] = [];

  for (let i = 1; i <= months; i++) {
    const dueDate = addMonthsClamped(firstDueDate, i - 1);

    const initialBalance = balance;
    const interest =
      months === 1 ? 0 : roundMoney(balance * tem);

    const amortization =
      i === months
        ? balance
        : roundMoney(monthlyPayment - interest);

    const amount = roundMoney(interest + amortization);
    const endingBalance = roundMoney(balance - amortization);

    totalInterest = roundMoney(totalInterest + interest);

    installments.push({
      number: i,
      dueDate: formatDateISO(dueDate),
      initialBalance,
      amortization,
      interest,
      amount,
      endingBalance: Math.max(endingBalance, 0),
    });

    balance = Math.max(endingBalance, 0);
  }

  const totalToPay = roundMoney(
    installments.reduce((sum, installment) => sum + installment.amount, 0)
  );

  return {
    tea,
    tem,
    graceInterest,
    initialDebt,
    monthlyPayment,
    totalInterest,
    totalToPay,
    firstDueDate: formatDateISO(firstDueDate),
    installments,
  };
};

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

  const [creditModality, setCreditModality] = useState<
    "end_of_month" | "installments" | null
  >(null);

  const [financingMonths, setFinancingMonths] = useState(1);

  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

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
    return product.cash_price;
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
  const installmentPreview =
  selectedCustomer &&
  purchaseModality === "credit" &&
  creditModality === "installments"
    ? calculateInstallmentPreview(
        selectedCustomer,
        total,
        financingMonths
      )
    : null;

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
      setCreditModality(null);
      setFinancingMonths(1);
    }
  };

  const changeCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setCreditModality(null);
    setFinancingMonths(1);
  };

  const handleSubmit = async () => {
    setSaveError("");

    if (!selectedCustomerId) {
      setSaveError("Selecciona un cliente.");
      return;
    }

    if (!purchaseModality) {
      setSaveError("Selecciona la modalidad de compra.");
      return;
    }

    if (cart.length === 0) {
      setSaveError("Agrega al menos un producto.");
      return;
    }

    if (purchaseModality === "credit" && !creditModality) {
      setSaveError("Selecciona la modalidad de crédito.");
      return;
    }

    if (isSaving) return;

    setIsSaving(true);

    try {
      await createPurchase({
        customer_id: selectedCustomerId,
        purchase_date: new Date().toISOString().slice(0, 10),
        modality: purchaseModality,
        financing_months:
          purchaseModality === "credit" && creditModality === "installments"
            ? financingMonths
            : null,
        total,
        expected_payment_date: null,
        credit_modality:
          purchaseModality === "credit" ? creditModality : null,
        items: cart.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      });

      router.push("/purchases");
      router.refresh();
      } catch (error) {
      console.error("Error al registrar compra:", error);

      if (error && typeof error === "object") {
        const err = error as {
          message?: string;
          code?: string;
          details?: string;
          hint?: string;
        };

        console.error("Mensaje:", err.message);
        console.error("Código:", err.code);
        console.error("Detalles:", err.details);
        console.error("Hint:", err.hint);

        setSaveError(
          [err.message, err.details, err.hint]
            .filter(Boolean)
            .join(" | ") || "No se pudo registrar la compra."
        );
      } else {
        setSaveError("No se pudo registrar la compra.");
      }
    } finally {
      setIsSaving(false);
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
            onChange={(event) => changeCustomer(event.target.value)}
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

      {/* Forma de pago del crédito */}
      {purchaseModality === "credit" && (
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="font-semibold text-ink">
            {t.creditPaymentSection}
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setCreditModality("end_of_month")}
              aria-pressed={creditModality === "end_of_month"}
              className={`rounded-xl border p-4 text-left transition ${
                creditModality === "end_of_month"
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-line hover:bg-surface-hover"
              }`}
            >
              <p className="font-semibold text-ink">
                {t.endOfMonth}
              </p>
              <p className="mt-1 text-sm text-muted">
                {t.endOfMonthDescription}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setCreditModality("installments")}
              aria-pressed={creditModality === "installments"}
              className={`rounded-xl border p-4 text-left transition ${
                creditModality === "installments"
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-line hover:bg-surface-hover"
              }`}
            >
              <p className="font-semibold text-ink">
                {t.installments}
              </p>
              <p className="mt-1 text-sm text-muted">
                {t.installmentsDescription}
              </p>
            </button>
          </div>

          {creditModality === "installments" && selectedCustomer && (
            <div className="mt-5 max-w-sm">
              <label
                htmlFor="financingMonths"
                className="mb-2 block text-sm font-medium text-ink"
              >
                {t.numberOfInstallments}
              </label>

              <select
                id="financingMonths"
                value={financingMonths}
                onChange={(event) =>
                  setFinancingMonths(Number(event.target.value))
                }
                className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-primary"
              >
                {Array.from(
                  {
                    length: selectedCustomer.max_financing_months,
                  },
                  (_, index) => index + 1
                ).map((months) => (
                  <option key={months} value={months}>
                    {months}
                  </option>
                ))}
              </select>

              {selectedCustomer.grace_type === "total" && (
                <p className="mt-3 text-sm text-muted">
                  {t.gracePeriodNotice}
                </p>
              )}
            </div>
          )}
        </section>
      )}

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

      {/* Simulación de cuotas */}
      {installmentPreview && (
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <CreditCard className="size-5 text-primary" />
            <h2 className="font-semibold text-ink">
              Simulación de financiamiento
            </h2>
          </div>

          <p className="mt-1 text-sm text-muted">
            Este es el cronograma estimado de pagos para{" "}
            {selectedCustomer?.full_name}.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-surface-hover p-4">
              <p className="text-xs text-muted">Capital de compra</p>
              <p className="mt-1 text-lg font-bold text-ink">
                {formatCurrency(total)}
              </p>
            </div>

            <div className="rounded-xl bg-surface-hover p-4">
              <p className="text-xs text-muted">Tasa efectiva anual (TEA)</p>
              <p className="mt-1 text-lg font-bold text-ink">
                {(installmentPreview.tea * 100).toFixed(2)}%
              </p>
            </div>

            <div className="rounded-xl bg-surface-hover p-4">
              <p className="text-xs text-muted">
                Interés del período inicial
              </p>
              <p className="mt-1 text-lg font-bold text-ink">
                {formatCurrency(installmentPreview.graceInterest)}
              </p>
            </div>

            <div className="rounded-xl bg-surface-hover p-4">
              <p className="text-xs text-muted">Total a pagar</p>
              <p className="mt-1 text-lg font-bold text-primary">
                {formatCurrency(
                  installmentPreview.totalToPay +
                    (selectedCustomer?.grace_type === "partial"
                      ? installmentPreview.graceInterest
                      : 0)
                )}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <h3 className="mb-3 font-semibold text-ink">
              Cronograma de pagos
            </h3>

            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full min-w-[650px] text-sm">
                <thead className="bg-surface-hover text-muted">
                  <tr>
                    <th className="px-4 py-3 text-left">Cuota</th>
                    <th className="px-4 py-3 text-left">Vencimiento</th>
                    <th className="px-4 py-3 text-right">Capital</th>
                    <th className="px-4 py-3 text-right">Interés</th>
                    <th className="px-4 py-3 text-right">Importe</th>
                  </tr>
                </thead>

                <tbody>
                  {installmentPreview.installments.map((installment) => (
                    <tr
                      key={installment.number}
                      className="border-t border-line"
                    >
                      <td className="px-4 py-3 font-medium text-ink">
                        {installment.number}
                      </td>

                      <td className="px-4 py-3 text-muted">
                        {new Date(
                          `${installment.dueDate}T12:00:00`
                        ).toLocaleDateString("es-PE")}
                      </td>

                      <td className="px-4 py-3 text-right text-muted">
                        {formatCurrency(installment.amortization)}
                      </td>

                      <td className="px-4 py-3 text-right text-muted">
                        {formatCurrency(installment.interest)}
                      </td>

                      <td className="px-4 py-3 text-right font-semibold text-ink">
                        {formatCurrency(installment.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-line p-4">
              <p className="text-xs text-muted">Número de cuotas</p>
              <p className="mt-1 font-semibold text-ink">
                {installmentPreview.installments.length}
              </p>
            </div>

            <div className="rounded-xl border border-line p-4">
              <p className="text-xs text-muted">Intereses de las cuotas</p>
              <p className="mt-1 font-semibold text-ink">
                {formatCurrency(installmentPreview.totalInterest)}
              </p>
            </div>

            <div className="rounded-xl border border-line p-4">
              <p className="text-xs text-muted">Cuota mensual aproximada</p>
              <p className="mt-1 font-semibold text-ink">
                {formatCurrency(installmentPreview.monthlyPayment)}
              </p>
            </div>
          </div>

          {selectedCustomer?.grace_type === "partial" && (
            <p className="mt-3 text-sm text-muted">
              El interés del período inicial se registra por separado y no
              está incluido en las cuotas.
            </p>
          )}

          {selectedCustomer?.grace_type === "total" && (
            <p className="mt-3 text-sm text-muted">
              El interés del período inicial está incorporado en la deuda
              financiada.
            </p>
          )}
        </section>
      )}

      {/* Confirmar compra */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        {saveError && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <p>{saveError}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSaving || !selectedCustomerId || !purchaseModality || cart.length === 0 || (purchaseModality === "credit" && !creditModality)}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving && <LoaderCircle className="size-5 animate-spin" />}
          {isSaving ? "Registrando compra..." : "Registrar compra"}
        </button>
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
