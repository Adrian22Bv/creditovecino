
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  FileText,
  LoaderCircle,
  RefreshCw,
  Search,
  Wallet,
} from "lucide-react";

import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";
import { useCustomers } from "@/src/modules/customers";
import { useAccountStatement } from "@/src/modules/reports/hooks/useAccountStatement";

import type { AccountStatementMovement } from "@/src/modules/reports/types/accountStatement.types";

function formatCurrency(value: number, currency = "PEN") {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(`${value.slice(0, 10)}T00:00:00`);

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function movementLabel(type: AccountStatementMovement["type"]) {
  const labels = {
    purchase: "Compra",
    payment: "Pago",
    interest: "Interés",
    late_fee: "Mora",
  };

  return labels[type];
}

export default function AccountStatementPage() {
  const [storeId, setStoreId] = useState("");
  const [storeLoading, setStoreLoading] = useState(true);
  const [storeError, setStoreError] = useState<string | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");

  const {
    customers,
    isLoading: customersLoading,
    error: customersError,
  } = useCustomers(storeId);

  const {
    data,
    isLoading: statementLoading,
    error: statementError,
    loadStatement,
  } = useAccountStatement();

  useEffect(() => {
    let mounted = true;

    async function loadStore() {
      try {
        const store = await getCurrentUserStore();

        if (mounted) setStoreId(store.id);
      } catch (error) {
        if (mounted) {
          setStoreError(
            error instanceof Error ? error.message : "STORE_LOAD_ERROR"
          );
        }
      } finally {
        if (mounted) setStoreLoading(false);
      }
    }

    void loadStore();

    return () => {
      mounted = false;
    };
  }, []);

  const selectedCustomer = customers.find(
    (customer) => customer.id === selectedCustomerId
  );

  const currency = selectedCustomer?.currency || "PEN";

  const handleCustomerChange = (customerId: string) => {
    setSelectedCustomerId(customerId);
    void loadStatement(customerId);
  };

  const movements = useMemo(
    () => [...data.movements].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    ),
    [data.movements]
  );

  if (storeLoading || customersLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted">Cargando estado de cuenta...</p>
      </div>
    );
  }

  if (storeError || !storeId) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <AlertCircle className="size-9 text-red-500" />
        <p className="font-semibold text-ink">No se pudo cargar la tienda</p>
        <p className="text-sm text-muted">{storeError}</p>
        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <RefreshCw size={16} />
          Intentar nuevamente
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Estado de cuenta</h1>
          <p className="mt-1 text-sm text-muted">
            Consulta los movimientos, cargos y pagos de tus clientes.
          </p>
        </div>
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <FileText size={23} />
        </div>
      </div>

      <section className="rounded-xl border border-line bg-white p-5">
        <div className="mb-3 flex items-center gap-2">
          <Search size={18} className="text-primary" />
          <h2 className="font-semibold text-ink">Seleccionar cliente</h2>
        </div>

        <select
          value={selectedCustomerId}
          onChange={(event) => handleCustomerChange(event.target.value)}
          className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-primary sm:max-w-xl"
        >
          <option value="">Selecciona un cliente...</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.full_name} — {customer.document_number}
            </option>
          ))}
        </select>

        {customersError && (
          <p className="mt-2 text-sm text-red-600">{customersError}</p>
        )}

        {customers.length === 0 && !customersError && (
          <p className="mt-3 text-sm text-muted">
            Todavía no tienes clientes registrados.
          </p>
        )}
      </section>

      {selectedCustomer && (
        <>
          <section className="rounded-xl border border-line bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-muted">Cliente seleccionado</p>
                <h2 className="mt-1 text-lg font-bold text-ink">
                  {selectedCustomer.full_name}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {selectedCustomer.document_type}:{" "}
                  {selectedCustomer.document_number}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs text-muted">Límite de crédito</p>
                <p className="mt-1 text-xl font-bold text-primary">
                  {formatCurrency(
                    Number(selectedCustomer.credit_limit || 0),
                    currency
                  )}
                </p>
              </div>
            </div>
          </section>

          {statementError && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle size={18} />
              <span>{statementError}</span>
            </div>
          )}

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Compras al crédito"
              value={formatCurrency(data.summary.totalPurchases, currency)}
              icon={<ArrowUpRight size={20} />}
              color="blue"
            />
            <SummaryCard
              title="Total pagado"
              value={formatCurrency(data.summary.totalPayments, currency)}
              icon={<ArrowDownLeft size={20} />}
              color="green"
            />
            <SummaryCard
              title="Intereses y mora"
              value={formatCurrency(
                data.summary.totalInterest + data.summary.totalLateFees,
                currency
              )}
              icon={<Wallet size={20} />}
              color="orange"
            />
            <SummaryCard
              title="Saldo pendiente"
              value={formatCurrency(
                data.summary.outstandingBalance,
                currency
              )}
              icon={<Wallet size={20} />}
              color="purple"
            />
          </section>

          <section className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-ink">Movimientos</h2>
                <p className="mt-1 text-xs text-muted">
                  Historial de compras, intereses, cargos y pagos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadStatement(selectedCustomerId)}
                disabled={statementLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink transition hover:bg-field disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={statementLoading ? "animate-spin" : ""}
                />
                Actualizar
              </button>
            </div>

            {statementLoading ? (
              <div className="flex min-h-48 flex-col items-center justify-center gap-3">
                <LoaderCircle className="size-7 animate-spin text-primary" />
                <p className="text-sm text-muted">
                  Cargando movimientos...
                </p>
              </div>
            ) : movements.length === 0 ? (
              <div className="flex min-h-52 flex-col items-center justify-center px-5 text-center">
                <FileText size={32} className="text-muted" />
                <p className="mt-3 font-medium text-ink">
                  No hay movimientos registrados
                </p>
                <p className="mt-1 text-sm text-muted">
                  Este cliente todavía no tiene movimientos de crédito.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-field text-xs text-muted">
                    <tr>
                      <th className="px-5 py-3 font-medium">Fecha</th>
                      <th className="px-5 py-3 font-medium">Movimiento</th>
                      <th className="px-5 py-3 font-medium">Descripción</th>
                      <th className="px-5 py-3 text-right font-medium">
                        Cargo
                      </th>
                      <th className="px-5 py-3 text-right font-medium">
                        Abono
                      </th>
                      <th className="px-5 py-3 text-right font-medium">
                        Saldo
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {movements.map((movement) => (
                      <tr key={movement.id} className="transition hover:bg-field/50">
                        <td className="whitespace-nowrap px-5 py-4 text-muted">
                          {formatDate(movement.date)}
                        </td>
                        <td className="px-5 py-4">
                          <span className="rounded-full bg-field px-2.5 py-1 text-xs font-medium text-ink">
                            {movementLabel(movement.type)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-ink">
                          {movement.description}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right text-red-600">
                          {movement.debit > 0
                            ? formatCurrency(movement.debit, currency)
                            : "—"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right text-green-600">
                          {movement.credit > 0
                            ? formatCurrency(movement.credit, currency)
                            : "—"}
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-ink">
                          {formatCurrency(movement.balance, currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: "blue" | "green" | "orange" | "purple";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{title}</p>
        <span className={`flex size-9 items-center justify-center rounded-lg ${colors[color]}`}>
          {icon}
        </span>
      </div>
      <p className="mt-4 text-xl font-bold text-ink">{value}</p>
    </div>
  );
}
