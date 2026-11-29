
"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  LoaderCircle,
  Wallet,
  X,
} from "lucide-react";
import {
  previewPayment,
  registerPayment,
  type PaymentPreview,
  type RegisterPaymentResult,
} from "../services/paymentService";

interface Props {
  paymentListId: string;
  baseAmount: number;
  onSuccess: () => Promise<void> | void;
}

const currency = (amount: number) =>
  `S/ ${amount.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function PaymentRegistrationForm({
  paymentListId,
  baseAmount,
  onSuccess,
}: Props) {
  const [amountReceived, setAmountReceived] = useState(
    baseAmount.toFixed(2)
  );
  const [paymentDate, setPaymentDate] = useState(getToday());
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [reference, setReference] = useState("");
  const [preview, setPreview] = useState<PaymentPreview | null>(null);
  const [success, setSuccess] = useState<RegisterPaymentResult | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [previewError, setPreviewError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadPreview() {
      setLoadingPreview(true);
      setPreviewError("");
      setPreview(null);

      try {
        const result = await previewPayment(paymentListId, paymentDate);

        if (!cancelled) {
          setPreview(result);
          setAmountReceived(result.total_due.toFixed(2));
        }
      } catch (err) {
        if (!cancelled) {
          setPreviewError(
            err instanceof Error
              ? err.message
              : "No se pudo calcular el total."
          );
        }
      } finally {
        if (!cancelled) setLoadingPreview(false);
      }
    }

    loadPreview();

    return () => {
      cancelled = true;
    };
  }, [paymentListId, paymentDate]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const amount = Number(amountReceived);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Ingresa un importe válido.");
      return;
    }

    if (!paymentDate) {
      setError("Selecciona la fecha del pago.");
      return;
    }

    if (!preview || loadingPreview || previewError) {
      setError("Espera a que se calcule el total a pagar.");
      return;
    }

    if (amount < preview.total_due) {
      setError(
        `El importe recibido debe ser como mínimo ${currency(preview.total_due)}.`
      );
      return;
    }

    try {
      setLoading(true);

      const result = await registerPayment({
        paymentListId,
        actualPaymentDate: paymentDate,
        paymentMethod,
        amountReceived: amount,
        reference,
      });

      setSuccess(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo registrar el pago."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCloseSuccess() {
    setSuccess(null);
    await onSuccess();
  }

  return (
    <>
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
            <Wallet className="size-5" />
          </div>

          <div>
            <h2 className="font-semibold text-ink">Registrar pago</h2>
            <p className="text-xs text-muted">
              Registra el importe recibido del cliente.
            </p>
          </div>
        </div>

        <div className="mb-5 rounded-xl bg-field p-4">
          <p className="text-sm text-muted">
            Capital e interés compensatorio
          </p>
          <p className="mt-1 text-xl font-bold text-ink">
            {currency(preview?.base_amount ?? baseAmount)}
          </p>

          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-muted">Mora</span>
            <span className="font-semibold text-ink">
              {loadingPreview
                ? "Calculando..."
                : preview
                  ? currency(preview.late_fee)
                  : "—"}
            </span>
          </div>

          <div className="mt-3 border-t border-line pt-3">
            <div className="flex items-center justify-between">
              <span className="font-medium text-ink">Total a pagar</span>
              <span className="text-xl font-bold text-primary">
                {loadingPreview
                  ? "Calculando..."
                  : preview
                    ? currency(preview.total_due)
                    : "—"}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Importe recibido (S/)
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amountReceived}
                onChange={(event) => setAmountReceived(event.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-primary"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Fecha de pago
              </label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(event) => setPaymentDate(event.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Método de pago
              </label>
              <select
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-primary"
              >
                <option value="cash">Efectivo</option>
                <option value="yape">Yape</option>
                <option value="plin">Plin</option>
                <option value="transfer">Transferencia bancaria</option>
                <option value="card">Tarjeta</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Referencia (opcional)
              </label>
              <input
                type="text"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-primary"
                placeholder="N.º de operación"
              />
            </div>
          </div>

          {previewError && (
            <div className="rounded-lg border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
              {previewError}
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || loadingPreview || !preview || !!previewError}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {(loading || loadingPreview) && (
                <LoaderCircle className="size-4 animate-spin" />
              )}
              {loading
                ? "Registrando..."
                : loadingPreview
                  ? "Calculando..."
                  : "Registrar pago"}
            </button>
          </div>
        </form>
      </section>

      {success && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-success-title"
            className="w-full max-w-md animate-in fade-in zoom-in-95 rounded-2xl border border-line bg-surface p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-success/10 text-success">
                <CheckCircle2 className="size-8" />
              </div>

              <button
                type="button"
                onClick={handleCloseSuccess}
                className="rounded-lg p-2 text-muted transition hover:bg-field hover:text-ink"
                aria-label="Cerrar"
              >
                <X className="size-5" />
              </button>
            </div>

            <h2
              id="payment-success-title"
              className="text-xl font-bold text-ink"
            >
              ¡Pago registrado!
            </h2>

            <p className="mt-1 text-sm text-muted">
              El pago se registró correctamente en CréditoVecino.
            </p>

            <div className="mt-6 space-y-3 rounded-xl bg-field p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Importe aplicado</span>
                <span className="font-semibold text-ink">
                  {currency(success.amount)}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted">Mora</span>
                <span className="font-semibold text-ink">
                  {currency(success.late_fee)}
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-line pt-3 text-sm">
                <span className="text-muted">Vuelto</span>
                <span className="font-semibold text-ink">
                  {currency(success.change_amount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseSuccess}
              className="mt-6 w-full rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
