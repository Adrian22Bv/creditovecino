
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

import StoresHeader from "../../components/StoresHeader";

vi.mock("@/src/shared/i18n", () => ({
  useI18n: () => ({
    translations: {
      stores: {
        title: "Gestión de tiendas",
        description: "Administra las tiendas registradas en la plataforma.",
        newStore: "Nueva tienda",
      },
    },
  }),
}));

describe("StoresHeader", () => {
  const onCreate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the page title", () => {
    render(<StoresHeader onCreate={onCreate} />);

    expect(
      screen.getByRole("heading", {
        name: "Gestión de tiendas",
      }),
    ).toBeInTheDocument();
  });

  it("renders the page description", () => {
    render(<StoresHeader onCreate={onCreate} />);

    expect(
      screen.getByText(
        "Administra las tiendas registradas en la plataforma.",
      ),
    ).toBeInTheDocument();
  });

  it("renders the new store button", () => {
    render(<StoresHeader onCreate={onCreate} />);

    expect(
      screen.getByRole("button", {
        name: "Nueva tienda",
      }),
    ).toBeInTheDocument();
  });

  it("calls onCreate when clicking the new store button", () => {
    render(<StoresHeader onCreate={onCreate} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Nueva tienda",
      }),
    );

    expect(onCreate).toHaveBeenCalledTimes(1);
  });
});
