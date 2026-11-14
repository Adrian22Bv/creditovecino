
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import StoreFeedbackModal from "../../components/StoreFeedbackModal";

vi.mock("@/src/shared/i18n", () => ({
  useI18n: () => ({
    translations: {
      stores: {
        successTitle: "Operación exitosa",
        errorTitle: "Ocurrió un error",
        confirm: "Entendido",
      },
    },
  }),
}));

afterEach(() => {
  cleanup();
});

describe("StoreFeedbackModal", () => {
  it("renders the success title when type is success", () => {
    render(
      <StoreFeedbackModal
        type="success"
        message="La tienda se creó correctamente"
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText("Operación exitosa")).toBeInTheDocument();
  });

  it("renders the error title when type is error", () => {
    render(
      <StoreFeedbackModal
        type="error"
        message="No se pudo guardar la tienda"
        onClose={vi.fn()}
      />
    );

    expect(screen.getByText("Ocurrió un error")).toBeInTheDocument();
  });

  it("displays the provided message", () => {
    render(
      <StoreFeedbackModal
        type="success"
        message="La tienda se creó correctamente"
        onClose={vi.fn()}
      />
    );

    expect(
      screen.getByText("La tienda se creó correctamente")
    ).toBeInTheDocument();
  });

  it("renders the confirmation button", () => {
    render(
      <StoreFeedbackModal
        type="success"
        message="Operación completada"
        onClose={vi.fn()}
      />
    );

    expect(
      screen.getByRole("button", { name: "Entendido" })
    ).toBeInTheDocument();
  });

  it("calls onClose when the confirmation button is clicked", () => {
    const onClose = vi.fn();

    render(
      <StoreFeedbackModal
        type="success"
        message="Operación completada"
        onClose={onClose}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Entendido" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders the alert dialog with modal accessibility attributes", () => {
    render(
      <StoreFeedbackModal
        type="success"
        message="Operación completada"
        onClose={vi.fn()}
      />
    );

    const dialog = screen.getByRole("alertdialog");

    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
  });

  it("renders the correct message after changing from success to error", () => {
    const onClose = vi.fn();

    const { rerender } = render(
      <StoreFeedbackModal
        type="success"
        message="Operación completada"
        onClose={onClose}
      />
    );

    expect(screen.getByText("Operación exitosa")).toBeInTheDocument();

    rerender(
      <StoreFeedbackModal
        type="error"
        message="No se pudo completar la operación"
        onClose={onClose}
      />
    );

    expect(screen.getByText("Ocurrió un error")).toBeInTheDocument();
    expect(
      screen.getByText("No se pudo completar la operación")
    ).toBeInTheDocument();
  });
});
