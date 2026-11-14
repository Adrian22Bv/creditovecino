
import {
  cleanup,
  render,
  screen,
} from "@testing-library/react";
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import StoresStats from "../../components/StoresStats";
import type { StoreStats } from "../../types/store.types";

vi.mock("@/src/shared/i18n", () => ({
  useI18n: () => ({
    translations: {
      stores: {
        activeStores: "Tiendas activas",
        inactiveStores: "Tiendas inactivas",
        totalCustomers: "Total de clientes",
      },
    },
  }),
}));

describe("StoresStats", () => {
  afterEach(() => {
    cleanup();
  });

  const stats: StoreStats = {
    activeStores: 12,
    inactiveStores: 5,
    totalCustomers: 150,
  };

  it("renders all three statistics", () => {
    render(<StoresStats stats={stats} />);

    expect(screen.getByText("Tiendas activas")).toBeInTheDocument();
    expect(screen.getByText("Tiendas inactivas")).toBeInTheDocument();
    expect(screen.getByText("Total de clientes")).toBeInTheDocument();
  });

  it("displays the active stores count", () => {
    render(<StoresStats stats={stats} />);

    expect(screen.getByText("12")).toBeInTheDocument();
  });

  it("displays the inactive stores count", () => {
    render(<StoresStats stats={stats} />);

    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("displays the total customers count", () => {
    render(<StoresStats stats={stats} />);

    expect(screen.getByText("150")).toBeInTheDocument();
  });

  it("formats large customer counts using locale formatting", () => {
    render(
      <StoresStats
        stats={{
          activeStores: 10,
          inactiveStores: 2,
          totalCustomers: 1500,
        }}
      />,
    );

    expect(
      screen.getByText((1500).toLocaleString()),
    ).toBeInTheDocument();
  });

  it("displays zero values correctly", () => {
    render(
      <StoresStats
        stats={{
          activeStores: 0,
          inactiveStores: 0,
          totalCustomers: 0,
        }}
      />,
    );

    expect(screen.getByText("Tiendas activas")).toBeInTheDocument();
    expect(screen.getByText("Tiendas inactivas")).toBeInTheDocument();
    expect(screen.getByText("Total de clientes")).toBeInTheDocument();

    expect(screen.getAllByText("0")).toHaveLength(3);
  });

  it("renders three statistic cards", () => {
    const { container } = render(<StoresStats stats={stats} />);

    expect(container.querySelectorAll("article")).toHaveLength(3);
  });
});
