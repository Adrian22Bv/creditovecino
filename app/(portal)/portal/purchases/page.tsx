
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ShoppingBag,
  CreditCard,
  Banknote,
  CalendarDays,
  Search,
  RefreshCw,
  ReceiptText,
  ChevronDown,
  ChevronUp,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Wallet,
  X,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { getCurrentPortalCustomer } from "@/src/modules/customer-portal/services/customerPortalService";

import {
  getCustomerPurchases,
  type CustomerPurchaseFilters,
} from "@/src/modules/customer-portal/services/customerPurchasesService";

import type { Purchase } from "@/src/modules/purchases/types/purchase.types";

import {
  getCustomerPendingInstallments,
  type CustomerPendingInstallment,
} from "@/src/modules/customer-portal/services/customerInstallmentsService";

import {
  previewCustomerInstallmentPayment,
  registerCustomerInstallmentPayment,
  type CustomerPaymentMethod,
  type CustomerInstallmentPaymentPreview,
} from "@/src/modules/customer-portal/services/customerInstallmentPaymentService";

function formatMoney(
  amount: number,
  currency: string,
  locale: string
) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

function formatDate(date: string, locale: string) {
  if (!date) return "—";

  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

const paymentMethodLabels: Record<CustomerPaymentMethod, string> = {
  cash: "Efectivo",
  yape: "Yape",
  plin: "Plin",
  transfer: "Transferencia",
  card: "Tarjeta",
};

export default function CustomerPurchasesPage() {
  const { translations, language } = useI18n();
  const t = translations.customerPurchases;

  const locale =
    language === "pt"
      ? "pt-BR"
      : language === "en"
        ? "en-US"
        : "es-PE";

  const statusConfig = {
    pending: {
      label: t.status.pending,
      className: "bg-amber-100 text-amber-700",
    },
    paid: {
      label: t.status.paid,
      className: "bg-emerald-100 text-emerald-700",
    },
    overdue: {
      label: t.status.overdue,
      className: "bg-red-100 text-red-700",
    },
    cancelled: {
      label: t.status.cancelled,
      className: "bg-gray-100 text-gray-600",
    },
  };

  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [currency, setCurrency] = useState("PEN");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [filters, setFilters] = useState<CustomerPurchaseFilters>({
    modality: "all",
    status: "all",
  });

  const [expandedPurchaseId, setExpandedPurchaseId] = useState<string | null>(
    null
  );
  const [installments, setInstallments] = useState<
    CustomerPendingInstallment[]
  >([]);
  const [loadingInstallments, setLoadingInstallments] = useState(false);
  const [installmentError, setInstallmentError] = useState(false);

  const [selectedInstallment, setSelectedInstallment] =
    useState<CustomerPendingInstallment | null>(null);
  const [preview, setPreview] =
    useState<CustomerInstallmentPaymentPreview | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  const [paymentMethod, setPaymentMethod] =
    useState<CustomerPaymentMethod | "">("");
  const [reference, setReference] = useState("");
  const [registering, setRegistering] = useState(false);
  const [paymentError, setPaymentError] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const loadPurchases = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const customer = await getCurrentPortalCustomer();
      setCurrency(customer.currency);

      const data = await getCustomerPurchases(customer.id, filters);
      setPurchases(data);
    } catch (err) {
      console.error("Error al cargar compras:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void loadPurchases();
  }, [loadPurchases]);

  const total = purchases.reduce(
    (sum, purchase) => sum + purchase.total,
    0
  );

  const toggleInstallments = async (purchaseId: string) => {
    if (expandedPurchaseId === purchaseId) {
      setExpandedPurchaseId(null);
      setInstallments([]);
      setSelectedInstallment(null);
      setPreview(null);
      setPaymentSuccess(false);
      setShowConfirmation(false);
      return;
    }

    try {
      setExpandedPurchaseId(purchaseId);
      setLoadingInstallments(true);
      setInstallmentError(false);
      setInstallments([]);
      setSelectedInstallment(null);
      setPreview(null);
      setPaymentSuccess(false);
      setPaymentError(false);
      setShowConfirmation(false);

      const customer = await getCurrentPortalCustomer();

      const data = await getCustomerPendingInstallments(
        customer.id,
        purchaseId
      );

      setInstallments(data);
    } catch (err) {
      console.error("Error al cargar cuotas:", err);
      setInstallmentError(true);
    } finally {
      setLoadingInstallments(false);
    }
  };

  const handleSelectInstallment = async (
    installment: CustomerPendingInstallment
  ) => {
    try {
      setSelectedInstallment(installment);
      setPreview(null);
      setPaymentMethod("");
      setReference("");
      setPreviewError(false);
      setPaymentError(false);
      setPaymentSuccess(false);
      setLoadingPreview(true);

      const result = await previewCustomerInstallmentPayment(
        installment.detail_id
      );

      setPreview(result);
    } catch (err) {
      console.error("Error al calcular el pago:", err);
      setPreviewError(true);
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleRegisterPayment = async () => {
    if (!selectedInstallment || !paymentMethod || !preview) return;

    try {
      setRegistering(true);
      setPaymentError(false);

      await registerCustomerInstallmentPayment({
        purchaseId: selectedInstallment.purchase_id,
        installmentId: selectedInstallment.installment_id,
        paymentMethod,
        reference,
      });

      setShowConfirmation(false);
      setPaymentSuccess(true);

      const purchaseId = selectedInstallment.purchase_id;

      setSelectedInstallment(null);
      setPreview(null);
      setPaymentMethod("");
      setReference("");

      const customer = await getCurrentPortalCustomer();

      const updatedInstallments = await getCustomerPendingInstallments(
        customer.id,
        purchaseId
      );

      setInstallments(updatedInstallments);

      await loadPurchases();
    } catch (err) {
      console.error("Error al registrar el pago:", err);
      setPaymentError(true);
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      {/* Encabezado */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-500">
            {t.portalLabel}
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {t.title}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {t.subtitle}
          </p>
        </div>

        <button
          onClick={() => void loadPurchases()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          {t.refresh}
        </button>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">{t.purchasesFound}</p>
            <ShoppingBag className="text-blue-500" size={20} />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {loading ? "—" : purchases.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">{t.cash}</p>
            <Banknote className="text-emerald-500" size={20} />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {loading
              ? "—"
              : purchases.filter((p) => p.modality === "cash").length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">{t.credit}</p>
            <CreditCard className="text-blue-500" size={20} />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {loading
              ? "—"
              : purchases.filter((p) => p.modality === "credit").length}
          </p>
        </div>
      </div>

      {/* Filtros */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Search size={18} className="text-slate-500" />
          <h2 className="font-semibold text-slate-900">
            {t.filterPurchases}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              {t.modality}
            </label>

            <select
              value={filters.modality}
              onChange={(e) =>
                setFilters((current) => ({
                  ...current,
                  modality: e.target.value as CustomerPurchaseFilters["modality"],
                }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400"
            >
              <option value="all">{t.allPurchases}</option>
              <option value="cash">{t.cash}</option>
              <option value="credit">{t.credit}</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              {t.statusLabel}
            </label>

            <select
              value={filters.status}
              onChange={(e) =>
                setFilters((current) => ({
                  ...current,
                  status: e.target.value as CustomerPurchaseFilters["status"],
                }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400"
            >
              <option value="all">{t.allStatuses}</option>
              <option value="pending">{t.status.pending}</option>
              <option value="paid">{t.status.paid}</option>
              <option value="overdue">{t.status.overdue}</option>
              <option value="cancelled">{t.status.cancelled}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Historial */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">
            {t.purchaseHistory}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {t.historyDescription}
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-16 text-slate-400">
            <RefreshCw size={25} className="animate-spin" />
            <p className="text-sm">{t.loading}</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <p className="text-sm text-red-600">{t.loadError}</p>

            <button
              onClick={() => void loadPurchases()}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              {t.retry}
            </button>
          </div>
        ) : purchases.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <div className="rounded-full bg-blue-50 p-4">
              <ReceiptText size={28} className="text-blue-500" />
            </div>

            <h3 className="font-semibold text-slate-800">
              {t.noPurchases}
            </h3>

            <p className="max-w-sm text-sm text-slate-500">
              {t.noPurchasesDescription}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100">
              {purchases.map((purchase) => {
                const status = statusConfig[purchase.status];
                const isExpanded = expandedPurchaseId === purchase.id;

                return (
                  <div key={purchase.id}>
                    <div className="flex flex-col gap-4 px-5 py-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-4">
                        <div className="rounded-xl bg-blue-50 p-3">
                          {purchase.modality === "cash" ? (
                            <Banknote size={21} className="text-blue-600" />
                          ) : (
                            <CreditCard size={21} className="text-blue-600" />
                          )}
                        </div>

                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {purchase.modality === "cash"
                              ? t.cashPurchase
                              : t.creditPurchase}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays size={13} />
                              {formatDate(purchase.purchase_date, locale)}
                            </span>

                            {purchase.expected_payment_date && (
                              <span>
                                {t.paymentDate}{" "}
                                {formatDate(
                                  purchase.expected_payment_date,
                                  locale
                                )}
                              </span>
                            )}

                            {purchase.financing_months && (
                              <span>
                                {purchase.financing_months} {t.months}
                              </span>
                            )}
                          </div>

                          <p className="mt-2 text-xs text-slate-400">
                            {t.code}: {purchase.id.slice(0, 8).toUpperCase()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                        <p className="text-lg font-bold text-slate-900">
                          {formatMoney(purchase.total, currency, locale)}
                        </p>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </div>
                    </div>

                    {purchase.modality === "credit" &&
                      purchase.status !== "cancelled" && (
                        <div className="px-5 pb-4">
                          <button
                            onClick={() =>
                              void toggleInstallments(purchase.id)
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-700 transition hover:bg-blue-100"
                          >
                            <Wallet size={16} />
                            {isExpanded
                              ? "Ocultar cuotas"
                              : "Ver cuotas"}
                            {isExpanded ? (
                              <ChevronUp size={16} />
                            ) : (
                              <ChevronDown size={16} />
                            )}
                          </button>
                        </div>
                      )}

                    {isExpanded && (
                      <div className="border-t border-slate-100 bg-slate-50 p-5">
                        <h4 className="mb-4 font-semibold text-slate-800">
                          Cuotas pendientes
                        </h4>

                        {loadingInstallments ? (
                          <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
                            <Loader2 size={18} className="animate-spin" />
                            Cargando cuotas...
                          </div>
                        ) : installmentError ? (
                          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                            <p className="text-sm text-red-600">
                              No se pudieron cargar las cuotas.
                            </p>
                            <button
                              onClick={() =>
                                void toggleInstallments(purchase.id)
                              }
                              className="mt-2 text-sm font-medium text-red-700 underline"
                            >
                              Reintentar
                            </button>
                          </div>
                        ) : installments.length === 0 ? (
                          <div className="rounded-lg border border-slate-200 bg-white p-5 text-center">
                            <CheckCircle2
                              size={26}
                              className="mx-auto text-emerald-500"
                            />
                            <p className="mt-2 text-sm text-slate-600">
                              No tienes cuotas pendientes para esta compra.
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {installments.map((installment) => {
                              const isSelected =
                                selectedInstallment?.detail_id ===
                                installment.detail_id;

                              return (
                                <button
                                  key={installment.detail_id}
                                  onClick={() =>
                                    void handleSelectInstallment(installment)
                                  }
                                  className={`flex w-full flex-col gap-3 rounded-lg border p-4 text-left transition sm:flex-row sm:items-center sm:justify-between ${
                                    isSelected
                                      ? "border-blue-500 bg-blue-50"
                                      : "border-slate-200 bg-white hover:border-blue-300"
                                  }`}
                                >
                                  <div>
                                    <p className="font-medium text-slate-800">
                                      {installment.is_end_of_month
                                        ? "Fin de mes"
                                        : `Cuota ${installment.installment_number}`}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                      Vence:{" "}
                                      {formatDate(installment.due_date, locale)}
                                    </p>
                                  </div>

                                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                                    <p className="font-semibold text-slate-900">
                                      {formatMoney(
                                        installment.base_amount,
                                        currency,
                                        locale
                                      )}
                                    </p>

                                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-700">
                                      Pendiente
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {selectedInstallment && (
                          <div className="mt-5 rounded-lg border border-slate-200 bg-white p-5">
                            <h4 className="font-semibold text-slate-900">
                              Detalle del pago
                            </h4>

                            {loadingPreview ? (
                              <div className="flex items-center gap-2 py-6 text-sm text-slate-500">
                                <Loader2 size={18} className="animate-spin" />
                                Calculando importe...
                              </div>
                            ) : previewError ? (
                              <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                <AlertCircle size={18} />
                                No se pudo calcular el importe. Inténtalo nuevamente.
                              </div>
                            ) : preview ? (
                              <>
                                <div className="mt-4 space-y-3 text-sm">
                                  <div className="flex justify-between gap-4">
                                    <span className="text-slate-500">Fecha de vencimiento</span>
                                    <span className="font-medium text-slate-800">
                                      {formatDate(preview.due_date, locale)}
                                    </span>
                                  </div>

                                  <div className="flex justify-between gap-4">
                                    <span className="text-slate-500">Capital</span>
                                    <span className="font-medium text-slate-800">
                                      {formatMoney(
                                        selectedInstallment.capital,
                                        currency,
                                        locale
                                      )}
                                    </span>
                                  </div>

                                  <div className="flex justify-between gap-4">
                                    <span className="text-slate-500">Interés</span>
                                    <span className="font-medium text-slate-800">
                                      {formatMoney(
                                        selectedInstallment.interest,
                                        currency,
                                        locale
                                      )}
                                    </span>
                                  </div>

                                  <div className="flex justify-between gap-4">
                                    <span className="text-slate-500">Días de atraso</span>
                                    <span className="font-medium text-slate-800">
                                      {preview.overdue_days}
                                    </span>
                                  </div>

                                  <div className="flex justify-between gap-4">
                                    <span className="text-slate-500">Mora</span>
                                    <span className="font-medium text-slate-800">
                                      {formatMoney(
                                        preview.late_fee,
                                        currency,
                                        locale
                                      )}
                                    </span>
                                  </div>

                                  <div className="flex justify-between gap-4 border-t border-slate-100 pt-3">
                                    <span className="font-semibold text-slate-800">
                                      Total a pagar
                                    </span>
                                    <span className="text-lg font-bold text-slate-900">
                                      {formatMoney(
                                        preview.total_amount,
                                        currency,
                                        locale
                                      )}
                                    </span>
                                  </div>
                                </div>

                                <div className="mt-6 space-y-4">
                                  <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                      Método de pago
                                    </label>

                                    <select
                                      value={paymentMethod}
                                      onChange={(e) =>
                                        setPaymentMethod(
                                          e.target.value as CustomerPaymentMethod | ""
                                        )
                                      }
                                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-400"
                                    >
                                      <option value="">Selecciona un método</option>
                                      <option value="cash">Efectivo</option>
                                      <option value="yape">Yape</option>
                                      <option value="plin">Plin</option>
                                      <option value="transfer">Transferencia</option>
                                      <option value="card">Tarjeta</option>
                                    </select>
                                  </div>

                                  <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700">
                                      Referencia (opcional)
                                    </label>

                                    <input
                                      type="text"
                                      value={reference}
                                      onChange={(e) =>
                                        setReference(e.target.value)
                                      }
                                      placeholder="N.º de operación o referencia"
                                      maxLength={150}
                                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-400"
                                    />
                                  </div>

                                  {paymentError && (
                                    <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                                      <AlertCircle size={18} />
                                      No se pudo registrar el pago. Verifica los datos e inténtalo nuevamente.
                                    </div>
                                  )}

                                  <button
                                    onClick={() => setShowConfirmation(true)}
                                    disabled={
                                      !paymentMethod ||
                                      registering ||
                                      !preview
                                    }
                                    className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                  >
                                    Confirmar pago
                                  </button>
                                </div>
                              </>
                            ) : null}
                          </div>
                        )}

                        {paymentSuccess && (
                          <div className="mt-4 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                            <CheckCircle2
                              size={21}
                              className="shrink-0 text-emerald-600"
                            />
                            <p className="text-sm font-medium text-emerald-700">
                              El pago se registró correctamente.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-500">
                {purchases.length} {t.purchasesCount}
              </p>

              <p className="text-sm font-semibold text-slate-700">
                {t.totalShown}:{" "}
                {formatMoney(total, currency, locale)}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Popup de confirmación */}
      {showConfirmation && preview && selectedInstallment && paymentMethod && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => {
            if (!registering) setShowConfirmation(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Confirmar pago
              </h2>

              <button
                onClick={() => setShowConfirmation(false)}
                disabled={registering}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
                aria-label="Cerrar"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Revisa los datos antes de registrar el pago.
            </p>

            <div className="mt-5 space-y-3 rounded-lg bg-slate-50 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Concepto</span>
                <span className="font-medium text-slate-800">
                  {selectedInstallment.is_end_of_month
                    ? "Fin de mes"
                    : `Cuota ${selectedInstallment.installment_number}`}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Método de pago</span>
                <span className="font-medium text-slate-800">
                  {paymentMethodLabels[paymentMethod]}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Referencia</span>
                <span className="max-w-[60%] break-all text-right font-medium text-slate-800">
                  {reference.trim() || "No especificada"}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-slate-200 pt-3">
                <span className="font-semibold text-slate-800">
                  Total a pagar
                </span>
                <span className="text-lg font-bold text-slate-900">
                  {formatMoney(preview.total_amount, currency, locale)}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Al continuar, el pago quedará registrado en tu cuenta.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowConfirmation(false)}
                disabled={registering}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                onClick={() => void handleRegisterPayment()}
                disabled={registering}
                className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {registering ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin" />
                    Registrando...
                  </span>
                ) : (
                  "Sí, registrar"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
