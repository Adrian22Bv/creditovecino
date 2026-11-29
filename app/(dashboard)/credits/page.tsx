
"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  LoaderCircle,
  RefreshCw,
  Search,
  Wallet,
} from "lucide-react";

import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";
import { useCreditOverview } from "@/src/modules/credit-conditions/hooks/useCreditOverview";

const currency = (amount: number) =>
  `S/ ${amount.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const date = (value: string | null) => {
  if (!value) return "—";

  return new Date(`${value}T00:00:00`).toLocaleDateString("es-PE");
};

const STATUS_LABELS = {
  paid: "Pagado",
  overdue: "Vencido",
  active: "Vigente",
};

const STATUS_STYLES = {
  paid: "bg-emerald-50 text-emerald-700",
  overdue: "bg-red-50 text-red-700",
  active: "bg-blue-50 text-blue-700",
};

export default function CreditsPage() {
  const [storeId, setStoreId] = useState("");
  const [storeLoading, setStoreLoading] = useState(true);
  const [storeError, setStoreError] = useState(false);

  const {
    totalCredits,
    totalFinanced,
    totalPaid,
    totalOutstanding,
    filteredCredits,
    search,
    setSearch,
    status,
    setStatus,
    isLoading,
    error,
    refresh,
  } = useCreditOverview(storeId);

  useEffect(() => {
    let mounted = true;

    async function loadStore() {
      try {
        const store = await getCurrentUserStore();

        if (mounted) setStoreId(store.id);
      } catch (err) {
        console.error("Error loading store:", err);

        if (mounted) setStoreError(true);
      } finally {
        if (mounted) setStoreLoading(false);
      }
    }

    void loadStore();

    return () => {
      mounted = false;
    };
  }, []);

  if (storeLoading || (storeId && isLoading)) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted">Cargando créditos...</p>
      </div>
    );
  }

  if (storeError) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <AlertCircle className="size-9 text-danger" />
        <p className="font-semibold text-ink">
          No se pudo cargar la información de la tienda.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-ink">Créditos</h1>
          <p className="mt-1 text-sm text-muted">
            Consulta los créditos otorgados y controla los saldos pendientes.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-field disabled:opacity-50"
        >
          <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </header>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>No se pudieron cargar los créditos.</span>
          <button onClick={refresh} className="font-semibold underline">
            Reintentar
          </button>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total de créditos"
          value={totalCredits.toString()}
          description="Compras financiadas"
          icon={<CreditCard className="size-5" />}
        />

        <SummaryCard
          title="Capital financiado"
          value={currency(totalFinanced)}
          description="Importe total otorgado"
          icon={<Wallet className="size-5" />}
        />

        <SummaryCard
          title="Capital amortizado"
          value={currency(totalPaid)}
          description="Capital ya pagado"
          icon={<CheckCircle2 className="size-5" />}
        />

        <SummaryCard
          title="Capital pendiente"
          value={currency(totalOutstanding)}
          description="Saldo por recuperar"
          icon={<Clock3 className="size-5" />}
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="font-semibold text-ink">Créditos registrados</h2>
            <p className="mt-1 text-xs text-muted">
              {filteredCredits.length} resultados
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar cliente..."
                className="w-full rounded-lg border border-line bg-white py-2.5 pl-9 pr-3 text-sm text-ink outline-none focus:border-primary sm:w-64"
              />
            </div>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary"
            >
              <option value="all">Todos los estados</option>
              <option value="active">Vigentes</option>
              <option value="overdue">Vencidos</option>
              <option value="paid">Pagados</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-field text-xs uppercase text-muted">
              <tr>
                <th className="px-6 py-4 font-semibold">Cliente</th>
                <th className="px-6 py-4 font-semibold">Fecha</th>
                <th className="px-6 py-4 font-semibold">Financiado</th>
                <th className="px-6 py-4 font-semibold">Amortizado</th>
                <th className="px-6 py-4 font-semibold">Saldo</th>
                <th className="px-6 py-4 font-semibold">Cuotas</th>
                <th className="px-6 py-4 font-semibold">Próximo vencimiento</th>
                <th className="px-6 py-4 font-semibold">Estado</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line">
              {filteredCredits.map((credit) => (
                <tr key={credit.id} className="transition hover:bg-field/60">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-ink">
                      {credit.customerName}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {credit.documentNumber || "Sin documento"}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-muted">
                    {date(credit.purchaseDate)}
                  </td>

                  <td className="px-6 py-4 font-medium text-ink">
                    {currency(credit.total)}
                  </td>

                  <td className="px-6 py-4 text-emerald-700">
                    {currency(credit.paidCapital)}
                  </td>

                  <td className="px-6 py-4 font-semibold text-ink">
                    {currency(credit.outstandingCapital)}
                  </td>

                  <td className="px-6 py-4 text-muted">
                    {credit.installmentCount > 0
                      ? `${credit.paidInstallments}/${credit.installmentCount}`
                      : credit.financingMonths
                        ? `${credit.financingMonths} meses`
                        : "Sin cuotas"}
                  </td>

                  <td className="px-6 py-4 text-muted">
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays className="size-4" />
                      {date(credit.expectedPaymentDate)}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[credit.status]}`}
                    >
                      {STATUS_LABELS[credit.status]}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredCredits.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center">
                    <CreditCard className="mx-auto size-9 text-muted/50" />
                    <p className="mt-3 font-medium text-ink">
                      No se encontraron créditos
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Prueba cambiando los filtros o registra una compra al crédito.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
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

      <p className="mt-4 text-2xl font-bold tracking-tight text-ink">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted">{description}</p>
    </article>
  );
}
