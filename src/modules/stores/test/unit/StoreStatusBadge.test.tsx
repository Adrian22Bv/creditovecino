
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import StoreStatusBadge from "../../components/StoreStatusBadge";

vi.mock("@/src/shared/i18n", () => ({
  useI18n: () => ({
    translations: {
      stores: {
        statusBadge: {
          active: "Activo",
          inactive: "Inactivo",
        },
      },
    },
  }),
}));

afterEach(() => {
  cleanup();
});

describe("StoreStatusBadge", () => {
  it("renders the active status text", () => {
    render(<StoreStatusBadge isActive={true} />);

    expect(screen.getByText("Activo")).toBeInTheDocument();
  });

  it("renders the inactive status text", () => {
    render(<StoreStatusBadge isActive={false} />);

    expect(screen.getByText("Inactivo")).toBeInTheDocument();
  });

  it("applies success styles when active", () => {
    render(<StoreStatusBadge isActive={true} />);

    const badge = screen.getByText("Activo");

    expect(badge).toHaveClass("bg-success/10");
    expect(badge).toHaveClass("text-success");
  });

  it("applies danger styles when inactive", () => {
    render(<StoreStatusBadge isActive={false} />);

    const badge = screen.getByText("Inactivo");

    expect(badge).toHaveClass("bg-danger/10");
    expect(badge).toHaveClass("text-danger");
  });

  it("updates the displayed status when isActive changes", () => {
    const { rerender } = render(
      <StoreStatusBadge isActive={true} />
    );

    expect(screen.getByText("Activo")).toBeInTheDocument();

    rerender(<StoreStatusBadge isActive={false} />);

    expect(screen.getByText("Inactivo")).toBeInTheDocument();
    expect(screen.queryByText("Activo")).not.toBeInTheDocument();
  });
});
