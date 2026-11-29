
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  LoaderCircle,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShoppingBag,
  UserRound,
  Wallet,
} from "lucide-react";

import {
  getPurchaseById,
  type PurchaseWithDetails,
} from "@/src/modules/purchases";

import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";

const currency = (amount: number) =>
  `S/ ${amount.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const date = (value: string | null) => {
  if (!value) return "—";

  return new Date(`${value}T00:00:00`).toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente",
  paid: "Pagado",
  overdue: "Vencido",
  cancelled: "Cancelado",
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  paid: "bg-emerald-50 text-emerald-700",
  overdue: "bg-red-50 text-red-700",
  cancelled: "bg-gray-100 text-gray-700",
};

export default function PurchaseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const purchaseId = params.id;

  const [purchase, setPurchase] = useState<PurchaseWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [notFound, setNotFound] = useState(false);

  async function loadPurchase() {
    setIsLoading(true);
    setError(false);
    setNotFound(false);

    try {
      const store = await getCurrentUserStore();

      const result = await getPurchaseById(purchaseId, store.id);

      if (!result) {
        setNotFound(true);
        setPurchase(null);
        return;
      }

      setPurchase(result);
    } catch (err) {
      console.error("Error loading purchase detail:", err);
      setError(true);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadPurchase();
  }, [purchaseId]);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted">Cargando detalle de compra...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <AlertCircle className="size-9 text-danger" />

        <p className="font-semibold text-ink">
          No se pudo cargar el detalle de la compra.
        </p>

        <button
          type="button"
          onClick={() => void loadPurchase()}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <RefreshCw className="size-4" />
          Reintentar
        </button>
      </div>
    );
  }

  if (notFound || !purchase) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <ShoppingBag className="size-10 text-muted" />

        <h2 className="font-semibold text-ink">
          Compra no encontrada
        </h2>

        <p className="text-sm text-muted">
          No se encontró la compra o no tienes acceso a ella.
        </p>

        <button
          type="button"
          onClick={() => router.push("/purchases")}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="size-4" />
          Volver a compras
        </button>
      </div>
    );
  }

  const isCredit = purchase.modality === "credit";

  return (
    <div className="space-y-6 pb-8">
      {/* Encabezado */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => router.push("/purchases")}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            Volver a compras
          </button>

          <h1 className="text-2xl font-bold text-ink">
            Detalle de compra
          </h1>

          <p className="mt-1 text-sm text-muted">
            Consulta la información y los productos registrados.
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-semibold ${
            STATUS_STYLES[purchase.status] ?? "bg-gray-100 text-gray-700"
          }`}
        >
          {STATUS_LABELS[purchase.status] ?? purchase.status}
        </span>
      </header>

      {/* Resumen */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total de compra"
          value={currency(purchase.total)}
          description="Importe registrado"
          icon={<Wallet className="size-5" />}
        />

        <SummaryCard
          title="Modalidad"
          value={isCredit ? "Al crédito" : "Al contado"}
          description="Forma de compra"
          icon={<CreditCard className="size-5" />}
        />

        <SummaryCard
          title="Fecha de compra"
          value={date(purchase.purchase_date)}
          description="Fecha de registro"
          icon={<CalendarDays className="size-5" />}
        />

        <SummaryCard
          title="Productos"
          value={purchase.items.length.toString()}
          description="Productos registrados"
          icon={<Package className="size-5" />}
        />
      </section>

      {/* Información del cliente */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
            <UserRound className="size-5" />
          </div>

          <div>
            <h2 className="font-semibold text-ink">
              Información del cliente
            </h2>
            <p className="text-xs text-muted">
              Datos del cliente asociado a la compra
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem
            label="Nombre completo"
            value={purchase.customer.full_name}
          />

          <InfoItem
            label="Documento"
            value={purchase.customer.document_number}
          />

          <InfoItem
            label="Teléfono"
            value={purchase.customer.phone || "No registrado"}
            icon={<Phone className="size-4" />}
          />

          <InfoItem
            label="Correo electrónico"
            value={purchase.customer.email || "No registrado"}
          />

          <InfoItem
            label="Dirección"
            value={purchase.customer.address || "No registrada"}
            icon={<MapPin className="size-4" />}
          />
        </div>
      </section>

      {/* Productos */}
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="border-b border-line px-5 py-4 sm:px-6">
          <h2 className="font-semibold text-ink">
            Productos de la compra
          </h2>

          <p className="mt-1 text-xs text-muted">
            {purchase.items.length} productos registrados
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-field text-xs uppercase text-muted">
              <tr>
                <th className="px-6 py-4 font-semibold">Producto</th>
                <th className="px-6 py-4 font-semibold">Precio unitario</th>
                <th className="px-6 py-4 font-semibold">Cantidad</th>
                <th className="px-6 py-4 text-right font-semibold">Subtotal</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line">
              {purchase.items.map((item) => (
                <tr key={item.id} className="transition hover:bg-field/40">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {item.product.image_url ? (
                        <img
                          src={item.product.image_url}
                          alt={item.product.name}
                          className="size-11 rounded-lg border border-line object-cover"
                        />
                      ) : (
                        <div className="flex size-11 items-center justify-center rounded-lg bg-field text-muted">
                          <Package className="size-5" />
                        </div>
                      )}

                      <div>
                        <p className="font-semibold text-ink">
                          {item.product.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {item.product.brand || item.product.category || "Producto"}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-muted">
                    {currency(item.unit_price)}
                  </td>

                  <td className="px-6 py-4 text-ink">
                    {item.quantity} {item.product.unit || "unid."}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-right font-semibold text-ink">
                    {currency(item.subtotal ?? item.quantity * item.unit_price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end border-t border-line bg-field/40 px-6 py-5">
          <div className="w-full space-y-2 sm:w-64">
            <div className="flex items-center justify-between text-sm text-muted">
              <span>Total de productos</span>
              <span>{purchase.items.length}</span>
            </div>

            <div className="flex items-center justify-between border-t border-line pt-3">
              <span className="font-semibold text-ink">Total</span>
              <span className="text-xl font-bold text-primary-dark">
                {currency(purchase.total)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Información del crédito */}
      {isCredit && (
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <CreditCard className="size-5" />
            </div>

            <div>
              <h2 className="font-semibold text-ink">
                Información del financiamiento
              </h2>
              <p className="text-xs text-muted">
                Condiciones de la compra al crédito
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem
              label="Modalidad de crédito"
              value={
                purchase.credit_modality === "installments"
                  ? "Por cuotas"
                  : purchase.credit_modality === "end_of_month"
                    ? "Fin de mes"
                    : "No especificada"
              }
            />

            <InfoItem
              label="Meses de financiamiento"
              value={
                purchase.financing_months
                  ? `${purchase.financing_months} meses`
                  : "No especificado"
              }
            />

            <InfoItem
              label="Fecha de pago esperada"
              value={date(purchase.expected_payment_date)}
              icon={<CalendarDays className="size-4" />}
            />
          </div>
        </section>
      )}

      {/* Cronograma de cuotas */}
      {isCredit && purchase.installments.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="border-b border-line px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <Clock3 className="size-5 text-primary" />

              <div>
                <h2 className="font-semibold text-ink">
                  Cronograma de cuotas
                </h2>
                <p className="mt-1 text-xs text-muted">
                  {purchase.installments.length} cuotas programadas
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-field text-xs uppercase text-muted">
                <tr>
                  <th className="px-5 py-4 font-semibold">N.º</th>
                  <th className="px-5 py-4 font-semibold">Vencimiento</th>
                  <th className="px-5 py-4 font-semibold">Amortización</th>
                  <th className="px-5 py-4 font-semibold">Interés</th>
                  <th className="px-5 py-4 font-semibold">Cuota</th>
                  <th className="px-5 py-4 font-semibold">Saldo final</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {purchase.installments
                  .slice()
                  .sort((a, b) => a.installment_number - b.installment_number)
                  .map((installment) => (
                    <tr key={installment.id} className="hover:bg-field/40">
                      <td className="px-5 py-4 font-semibold text-ink">
                        {installment.installment_number}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-muted">
                        {date(installment.due_date)}
                      </td>

                      <td className="px-5 py-4 text-ink">
                        {currency(installment.amortization)}
                      </td>

                      <td className="px-5 py-4 text-muted">
                        {currency(installment.interest)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-ink">
                        {currency(installment.installment_amount)}
                      </td>

                      <td className="px-5 py-4 text-muted">
                        {currency(installment.ending_balance)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {isCredit && purchase.installments.length === 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <CheckCircle2 className="size-5 shrink-0" />
          Esta compra no tiene cuotas registradas. Consulta las condiciones de financiamiento para conocer su vencimiento.
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{title}</p>

        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-xl font-bold tracking-tight text-ink">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted">{description}</p>
    </article>
  );
}

function InfoItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-muted">{label}</p>

      <div className="mt-1 flex items-center gap-2 text-sm font-medium text-ink">
        {icon && <span className="text-muted">{icon}</span>}
        <span>{value}</span>
      </div>
    </div>
  );
}
