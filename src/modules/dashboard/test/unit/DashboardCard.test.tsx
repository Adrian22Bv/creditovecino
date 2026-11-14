import "@testing-library/jest-dom/vitest";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import DashboardStats from "../../components/DashboardStats";
import RecentOperations from "../../components/RecentOperations";

describe("Dashboard components", () => {
  it("renders all four dashboard statistic cards", () => {
    render(
      <DashboardStats
        translations={{
          activeStores: "Negocios activos",
          customers: "Clientes totales",
          credits: "Créditos vigentes",
          pending: "Saldo pendiente global",
        }}
        stats={{
          activeStores: 1,
          customers: 3,
          credits: 3,
          pending: 328.6,
        }}
      />
    );

    expect(screen.getByText("Negocios activos")).toBeInTheDocument();
    expect(screen.getByText("Clientes totales")).toBeInTheDocument();
    expect(screen.getByText("Créditos vigentes")).toBeInTheDocument();
    expect(screen.getByText("Saldo pendiente global")).toBeInTheDocument();

    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getAllByText("3")).toHaveLength(2);
    expect(screen.getByText("S/ 328.60")).toBeInTheDocument();
  });

  it("renders recent operations with Spanish formatting", () => {
    render(
      <RecentOperations
        language="es"
        translations={{
          operations: "Últimas operaciones",
          allOperations: "Ver todas",
          purchase: "Compra",
          store: "Negocio",
          customer: "Cliente",
          date: "Fecha",
          amount: "Monto",
          status: "Estado",
          empty: "No hay operaciones",
          statusPending: "Pendiente",
          statusPaid: "Pagado",
          statusOverdue: "Atrasado",
          statusCancelled: "Anulado",
        }}
        operations={[
          {
            id: "40000000-0000-4000-8000-000000000001",
            purchaseDate: "2026-10-25",
            storeName: "Bodega Los Olivos",
            customerName: "Carlos Mendoza",
            amount: 300,
            status: "pending",
          },
        ]}
      />
    );

    expect(screen.getByText("Últimas operaciones")).toBeInTheDocument();
    expect(screen.getByText("COMP-0001")).toBeInTheDocument();
    expect(screen.getByText("Bodega Los Olivos")).toBeInTheDocument();
    expect(screen.getByText("Carlos Mendoza")).toBeInTheDocument();
    expect(screen.getByText("25/10/2026")).toBeInTheDocument();
    expect(screen.getByText("Pendiente")).toBeInTheDocument();
  });

  it("renders the empty state when there are no operations", () => {
    render(
      <RecentOperations
        language="es"
        translations={{
          operations: "Últimas operaciones",
          allOperations: "Ver todas",
          purchase: "Compra",
          store: "Negocio",
          customer: "Cliente",
          date: "Fecha",
          amount: "Monto",
          status: "Estado",
          empty: "No hay operaciones registradas",
          statusPending: "Pendiente",
          statusPaid: "Pagado",
          statusOverdue: "Atrasado",
          statusCancelled: "Anulado",
        }}
        operations={[]}
      />
    );

    expect(
      screen.getByText("No hay operaciones registradas")
    ).toBeInTheDocument();
  });

  it("translates operation status into English", () => {
    render(
      <RecentOperations
        language="en"
        translations={{
          operations: "Recent operations",
          allOperations: "View all",
          purchase: "Purchase",
          store: "Store",
          customer: "Customer",
          date: "Date",
          amount: "Amount",
          status: "Status",
          empty: "No operations",
          statusPending: "Pending",
          statusPaid: "Paid",
          statusOverdue: "Overdue",
          statusCancelled: "Cancelled",
        }}
        operations={[
          {
            id: "40000000-0000-4000-8000-000000000001",
            purchaseDate: "2026-10-25",
            storeName: "Test Store",
            customerName: "Test Customer",
            amount: 300,
            status: "paid",
          },
        ]}
      />
    );

    expect(screen.getByText("Paid")).toBeInTheDocument();
  });
});
