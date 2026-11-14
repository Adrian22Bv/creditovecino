
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import StoresTable from "../../components/StoresTable";
import type { StoreListItem } from "../../types/store.types";

vi.mock("@/src/shared/i18n", () => ({
  useI18n: () => ({
    translations: {
      stores: {
        table: {
          id: "ID",
          store: "Tienda",
          type: "Tipo",
          ruc: "RUC",
          administrator: "Administrador",
          customers: "Clientes",
          status: "Estado",
          actions: "Acciones",
          empty: "No hay tiendas registradas",
          view: "Ver",
          edit: "Editar",
          deactivate: "Desactivar",
          activate: "Activar",
        },
      },
    },
  }),
}));

vi.mock("../../components/StoreStatusBadge", () => ({
  default: ({ isActive }: { isActive: boolean }) => (
    <span>{isActive ? "Activa" : "Inactiva"}</span>
  ),
}));

const mockStore: StoreListItem = {
  id: "store-12345678",
  ownerUserId: "user-1",
  name: "Bodega Los Olivos",
  type: "Bodega",
  ruc: "20999999991",
  isActive: true,
  administratorName: "Carlos Mendoza",
  customerCount: 15,
  createdAt: "2026-01-01",
};

describe("StoresTable", () => {
  const onView = vi.fn();
  const onEdit = vi.fn();
  const onToggleStatus = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the table headers", () => {
    render(
      <StoresTable
        stores={[mockStore]}
        onView={onView}
        onEdit={onEdit}
        onToggleStatus={onToggleStatus}
      />,
    );

    expect(screen.getByText("ID")).toBeInTheDocument();
    expect(screen.getByText("Tienda")).toBeInTheDocument();
    expect(screen.getByText("Tipo")).toBeInTheDocument();
    expect(screen.getByText("RUC")).toBeInTheDocument();
    expect(screen.getByText("Administrador")).toBeInTheDocument();
    expect(screen.getByText("Clientes")).toBeInTheDocument();
    expect(screen.getByText("Estado")).toBeInTheDocument();
    expect(screen.getByText("Acciones")).toBeInTheDocument();
  });

  it("renders store information correctly", () => {
    render(
      <StoresTable
        stores={[mockStore]}
        onView={onView}
        onEdit={onEdit}
        onToggleStatus={onToggleStatus}
      />,
    );

    expect(screen.getByText("STORE-12")).toBeInTheDocument();
    expect(screen.getByText("Bodega Los Olivos")).toBeInTheDocument();
    expect(screen.getByText("Bodega")).toBeInTheDocument();
    expect(screen.getByText("20999999991")).toBeInTheDocument();
    expect(screen.getByText("Carlos Mendoza")).toBeInTheDocument();
    expect(screen.getByText("15")).toBeInTheDocument();
    expect(screen.getByText("Activa")).toBeInTheDocument();
  });

  it("renders the empty message when there are no stores", () => {
    render(
      <StoresTable
        stores={[]}
        onView={onView}
        onEdit={onEdit}
        onToggleStatus={onToggleStatus}
      />,
    );

    expect(
      screen.getByText("No hay tiendas registradas"),
    ).toBeInTheDocument();
  });

  it("calls onView with the selected store", () => {
    render(
      <StoresTable
        stores={[mockStore]}
        onView={onView}
        onEdit={onEdit}
        onToggleStatus={onToggleStatus}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Ver: Bodega Los Olivos",
      }),
    );

    expect(onView).toHaveBeenCalledTimes(1);
    expect(onView).toHaveBeenCalledWith(mockStore);
  });

  it("calls onEdit with the selected store", () => {
    render(
      <StoresTable
        stores={[mockStore]}
        onView={onView}
        onEdit={onEdit}
        onToggleStatus={onToggleStatus}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Editar: Bodega Los Olivos",
      }),
    );

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(mockStore);
  });

  it("calls onToggleStatus with the selected store", () => {
    render(
      <StoresTable
        stores={[mockStore]}
        onView={onView}
        onEdit={onEdit}
        onToggleStatus={onToggleStatus}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Desactivar: Bodega Los Olivos",
      }),
    );

    expect(onToggleStatus).toHaveBeenCalledTimes(1);
    expect(onToggleStatus).toHaveBeenCalledWith(mockStore);
  });

  it("shows activate action for inactive stores", () => {
    const inactiveStore = {
      ...mockStore,
      isActive: false,
    };

    render(
      <StoresTable
        stores={[inactiveStore]}
        onView={onView}
        onEdit={onEdit}
        onToggleStatus={onToggleStatus}
      />,
    );

    expect(
      screen.getByRole("button", {
        name: "Activar: Bodega Los Olivos",
      }),
    ).toBeInTheDocument();

    expect(screen.getByText("Inactiva")).toBeInTheDocument();
  });
});
