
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

import StoresFilters from "../../components/StoresFilters";

vi.mock("@/src/shared/i18n", () => ({
  useI18n: () => ({
    translations: {
      stores: {
        searchPlaceholder: "Buscar tiendas...",
        statusLabel: "Estado",
        all: "Todas",
        active: "Activas",
        inactive: "Inactivas",
      },
    },
  }),
}));

describe("StoresFilters", () => {
  const onSearchChange = vi.fn();
  const onStatusChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the search input and status filter", () => {
    render(
      <StoresFilters
        search=""
        status="all"
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
      />,
    );

    expect(
      screen.getByPlaceholderText("Buscar tiendas..."),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("combobox"),
    ).toBeInTheDocument();
  });

  it("renders all status filter options", () => {
    render(
      <StoresFilters
        search=""
        status="all"
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
      />,
    );

    const statusSelect = screen.getByRole("combobox");

    expect(statusSelect).toContainHTML("Todas");
    expect(statusSelect).toContainHTML("Activas");
    expect(statusSelect).toContainHTML("Inactivas");
  });

  it("displays the current search value", () => {
    render(
      <StoresFilters
        search="Bodega Los Olivos"
        status="all"
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
      />,
    );

    expect(
      screen.getByPlaceholderText("Buscar tiendas..."),
    ).toHaveValue("Bodega Los Olivos");
  });

  it("calls onSearchChange when entering a search value", () => {
    render(
      <StoresFilters
        search=""
        status="all"
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
      />,
    );

    fireEvent.change(
      screen.getByPlaceholderText("Buscar tiendas..."),
      {
        target: { value: "Mi Bodega" },
      },
    );

    expect(onSearchChange).toHaveBeenCalledTimes(1);
    expect(onSearchChange).toHaveBeenCalledWith("Mi Bodega");
  });

  it("calls onSearchChange when clearing the search", () => {
    render(
      <StoresFilters
        search="Mi Bodega"
        status="all"
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
      />,
    );

    fireEvent.change(
      screen.getByPlaceholderText("Buscar tiendas..."),
      {
        target: { value: "" },
      },
    );

    expect(onSearchChange).toHaveBeenCalledWith("");
  });

  it("displays the selected active status", () => {
    render(
      <StoresFilters
        search=""
        status="active"
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
      />,
    );

    expect(screen.getByRole("combobox")).toHaveValue("active");
  });

  it("calls onStatusChange when selecting active stores", () => {
    render(
      <StoresFilters
        search=""
        status="all"
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
      />,
    );

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "active" },
    });

    expect(onStatusChange).toHaveBeenCalledTimes(1);
    expect(onStatusChange).toHaveBeenCalledWith("active");
  });

  it("calls onStatusChange when selecting inactive stores", () => {
    render(
      <StoresFilters
        search=""
        status="all"
        onSearchChange={onSearchChange}
        onStatusChange={onStatusChange}
      />,
    );

    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "inactive" },
    });

    expect(onStatusChange).toHaveBeenCalledTimes(1);
    expect(onStatusChange).toHaveBeenCalledWith("inactive");
  });
});
