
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

import StoreForm from "../../components/StoreForm";
import type { StoreFormData } from "../../components/StoreForm";

vi.mock("@/src/shared/i18n", () => ({
  useI18n: () => ({
    translations: {
      stores: {
        businessInformation: "Información del negocio",
        businessName: "Nombre del negocio",
        businessNamePlaceholder: "Ingresa el nombre",
        businessType: "Tipo de negocio",
        selectType: "Selecciona un tipo",
        grocery: "Bodega",
        minimarket: "Minimarket",
        pharmacy: "Farmacia",
        other: "Otro",
        ruc: "RUC",
        rucPlaceholder: "Ingresa el RUC",
        phone: "Teléfono",
        phonePlaceholder: "Ingresa el teléfono",
        address: "Dirección",
        addressPlaceholder: "Ingresa la dirección",
        administratorCredentials: "Credenciales del administrador",
        administratorName: "Nombre del administrador",
        administratorNamePlaceholder: "Ingresa el nombre",
        username: "Usuario",
        usernamePlaceholder: "Ingresa el usuario",
        email: "Correo electrónico",
        emailPlaceholder: "Ingresa el correo",
        temporaryPassword: "Contraseña temporal",
        passwordPlaceholder: "Ingresa la contraseña",
        requirePasswordChange: "Solicitar cambio de contraseña",
        editCredentialsNote: "Las credenciales no se pueden modificar aquí.",
        cancel: "Cancelar",
        save: "Guardar",
        saving: "Guardando...",
      },
    },
  }),
}));

const initialData: StoreFormData = {
  name: "Bodega Los Olivos",
  type: "Grocery",
  ruc: "20999999991",
  phone: "987654321",
  address: "Av. Los Olivos 123",
  fullName: "Carlos Mendoza",
};

describe("StoreForm", () => {
  const onCancel = vi.fn();
  const onSubmit = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the business and administrator sections", () => {
    render(
      <StoreForm
        onCancel={onCancel}
        onSubmit={onSubmit}
      />,
    );

    expect(
      screen.getByText("Información del negocio"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Credenciales del administrador"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Nombre del negocio *"),
    ).toBeInTheDocument();

    expect(
      screen.getByText("Nombre del administrador *"),
    ).toBeInTheDocument();
  });

  it("renders credential fields when creating a store", () => {
    render(
      <StoreForm
        onCancel={onCancel}
        onSubmit={onSubmit}
      />,
    );

    expect(
      screen.getByPlaceholderText("Ingresa el usuario"),
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Ingresa el correo"),
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Ingresa la contraseña"),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("checkbox", {
        name: "Solicitar cambio de contraseña",
      }),
    ).toBeChecked();
  });

  it("renders initial data correctly", () => {
    render(
      <StoreForm
        onCancel={onCancel}
        onSubmit={onSubmit}
        initialData={initialData}
      />,
    );

    expect(
      screen.getByDisplayValue("Bodega Los Olivos"),
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("Ingresa el RUC"),
    ).toHaveValue("20999999991");

    expect(
      screen.getByPlaceholderText("Ingresa el teléfono"),
    ).toHaveValue("987654321");

    expect(
      screen.getByPlaceholderText("Ingresa la dirección"),
    ).toHaveValue("Av. Los Olivos 123");

    expect(
      screen.getByDisplayValue("Carlos Mendoza"),
    ).toBeInTheDocument();
  });

  it("hides credential fields when editing a store", () => {
    render(
      <StoreForm
        onCancel={onCancel}
        onSubmit={onSubmit}
        initialData={initialData}
        isEditing
      />,
    );

    expect(
      screen.queryByPlaceholderText("Ingresa el usuario"),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByPlaceholderText("Ingresa el correo"),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByPlaceholderText("Ingresa la contraseña"),
    ).not.toBeInTheDocument();

    expect(
      screen.getByText(
        "Las credenciales no se pueden modificar aquí.",
      ),
    ).toBeInTheDocument();
  });

  it("renders all available business types", () => {
    const { container } = render(
      <StoreForm
        onCancel={onCancel}
        onSubmit={onSubmit}
      />,
    );

    const typeSelect = container.querySelector(
      'select[name="type"]',
    );

    expect(typeSelect).not.toBeNull();
    expect(typeSelect).toHaveDisplayValue("Selecciona un tipo");

    expect(typeSelect).toContainHTML("Bodega");
    expect(typeSelect).toContainHTML("Minimarket");
    expect(typeSelect).toContainHTML("Farmacia");
    expect(typeSelect).toContainHTML("Otro");
  });

  it("only allows numeric characters in the RUC field", () => {
    render(
      <StoreForm
        onCancel={onCancel}
        onSubmit={onSubmit}
      />,
    );

    const rucInput = screen.getByPlaceholderText("Ingresa el RUC");

    fireEvent.change(rucInput, {
      target: { value: "20ABC999999991" },
    });

    expect(rucInput).toHaveValue("20999999991");
  });

  it("only allows nine numeric characters in the phone field", () => {
    render(
      <StoreForm
        onCancel={onCancel}
        onSubmit={onSubmit}
      />,
    );

    const phoneInput = screen.getByPlaceholderText(
      "Ingresa el teléfono",
    );

    fireEvent.change(phoneInput, {
      target: { value: "98ABC7654321" },
    });

    expect(phoneInput).toHaveValue("987654321");
  });

  it("calls onCancel when clicking the cancel button", () => {
    render(
      <StoreForm
        onCancel={onCancel}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Cancelar",
      }),
    );

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("submits the form with the entered data", () => {
    const { container } = render(
      <StoreForm
        onCancel={onCancel}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(
      container.querySelector('input[name="name"]')!,
      {
        target: { value: "Mi Bodega" },
      },
    );

    fireEvent.change(
      container.querySelector('select[name="type"]')!,
      {
        target: { value: "Grocery" },
      },
    );

    fireEvent.change(
      container.querySelector('input[name="ruc"]')!,
      {
        target: { value: "20123456789" },
      },
    );

    fireEvent.change(
      container.querySelector('input[name="phone"]')!,
      {
        target: { value: "987654321" },
      },
    );

    fireEvent.change(
      container.querySelector('input[name="address"]')!,
      {
        target: { value: "Av. Principal 123" },
      },
    );

    fireEvent.change(
      container.querySelector('input[name="fullName"]')!,
      {
        target: { value: "Carlos Mendoza" },
      },
    );

    fireEvent.change(
      container.querySelector('input[name="username"]')!,
      {
        target: { value: "admin" },
      },
    );

    fireEvent.change(
      container.querySelector('input[name="email"]')!,
      {
        target: { value: "admin@test.com" },
      },
    );

    fireEvent.change(
      container.querySelector('input[name="password"]')!,
      {
        target: { value: "Password123" },
      },
    );

    const form = container.querySelector("form")!;

    fireEvent.submit(form);

    expect(onSubmit).toHaveBeenCalledTimes(1);

    const submittedData = onSubmit.mock.calls[0][0] as FormData;

    expect(submittedData.get("name")).toBe("Mi Bodega");
    expect(submittedData.get("type")).toBe("Grocery");
    expect(submittedData.get("ruc")).toBe("20123456789");
    expect(submittedData.get("phone")).toBe("987654321");
    expect(submittedData.get("address")).toBe("Av. Principal 123");
    expect(submittedData.get("fullName")).toBe("Carlos Mendoza");
    expect(submittedData.get("username")).toBe("admin");
    expect(submittedData.get("email")).toBe("admin@test.com");
    expect(submittedData.get("password")).toBe("Password123");
  });

  it("shows the saving label and disables buttons while submitting", () => {
    render(
      <StoreForm
        onCancel={onCancel}
        onSubmit={onSubmit}
        isSubmitting
      />,
    );

    expect(
      screen.getByRole("button", {
        name: "Guardando...",
      }),
    ).toBeDisabled();

    expect(
      screen.getByRole("button", {
        name: "Cancelar",
      }),
    ).toBeDisabled();
  });
});
