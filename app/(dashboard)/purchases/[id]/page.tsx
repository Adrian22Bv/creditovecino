"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  LoaderCircle,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShoppingBag,
  UserRound,
  Wallet,
} from "lucide-react";

import {
  getPurchaseById,
  type PurchaseWithDetails,
} from "@/src/modules/purchases";

import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";
import { useI18n } from "@/src/shared/i18n";

const currency = (amount: number, locale: string) =>
  amount.toLocaleString(locale, {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const date = (value: string | null, locale: string) => {
  if (!value) return "—";

  return new Date(`${value}T00:00:00`).toLocaleDateString(locale, {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  paid: "bg-emerald-50 text-emerald-700",
  overdue: "bg-red-50 text-red-700",
  cancelled: "bg-gray-100 text-gray-700",
};

export default function PurchaseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const purchaseId = params.id;
  const { translations, language } = useI18n();
  const t = translations.purchaseDetail;
  const locale =
    language === "pt" ? "pt-BR" : language === "en" ? "en-US" : "es-PE";

  const [purchase, setPurchase] = useState<PurchaseWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [notFound, setNotFound] = useState(false);

  async function loadPurchase() {
    setIsLoading(true);
    setError(false);
    setNotFound(false);

    try {
      const store = await getCurrentUserStore();

      const result = await getPurchaseById(purchaseId, store.id);

      if (!result) {
        setNotFound(true);
        setPurchase(null);
        return;
      }

      setPurchase(result);
    } catch (err) {
      console.error("Error loading purchase detail:", err);
      setError(true);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadPurchase();
  }, [purchaseId]);

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted">{t.loading}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <AlertCircle className="size-9 text-danger" />

        <p className="font-semibold text-ink">
          {t.loadError}
        </p>

        <button
          type="button"
          onClick={() => void loadPurchase()}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <RefreshCw className="size-4" />
          {t.retry}
        </button>
      </div>
    );
  }

  if (notFound || !purchase) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <ShoppingBag className="size-10 text-muted" />

        <h2 className="font-semibold text-ink">
          {t.notFound}
        </h2>

        <p className="text-sm text-muted">
          {t.notFoundDescription}
        </p>

        <button
          type="button"
          onClick={() => router.push("/purchases")}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="size-4" />
          {t.backToPurchases}
        </button>
      </div>
    );
  }

  const isCredit = purchase.modality === "credit";

  return (
    <div className="space-y-6 pb-8">
      {/* Encabezado */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => router.push("/purchases")}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            {t.backToPurchases}
          </button>

          <h1 className="text-2xl font-bold text-ink">
            {t.title}
          </h1>

          <p className="mt-1 text-sm text-muted">
            {t.subtitle}
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-semibold ${
            STATUS_STYLES[purchase.status] ?? "bg-gray-100 text-gray-700"
          }`}
        >
          {t.status[purchase.status as keyof typeof t.status] ?? purchase.status}
        </span>
      </header>

      {/* Resumen */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title={t.purchaseTotal}
          value={currency(purchase.total, locale)}
          description={t.registeredAmount}
          icon={<Wallet className="size-5" />}
        />

        <SummaryCard
          title={t.modality}
          value={isCredit ? t.credit : t.cash}
          description={t.purchaseMethod}
          icon={<CreditCard className="size-5" />}
        />

        <SummaryCard
          title={t.purchaseDate}
          value={date(purchase.purchase_date, locale)}
          description={t.registrationDate}
          icon={<CalendarDays className="size-5" />}
        />

        <SummaryCard
          title={t.products}
          value={purchase.items.length.toString()}
          description={t.registeredProducts}
          icon={<Package className="size-5" />}
        />
      </section>

      {/* Información del cliente */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
            <UserRound className="size-5" />
          </div>

          <div>
            <h2 className="font-semibold text-ink">
              {t.customerInformation}
            </h2>
            <p className="text-xs text-muted">
              {t.customerDescription}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem
            label={t.fullName}
            value={purchase.customer.full_name}
          />

          <InfoItem
            label={t.document}
            value={purchase.customer.document_number}
          />

          <InfoItem
            label={t.phone}
            value={purchase.customer.phone || t.notRegistered}
            icon={<Phone className="size-4" />}
          />

          <InfoItem
            label={t.email}
            value={purchase.customer.email || t.notRegistered}
          />

          <InfoItem
            label={t.address}
            value={purchase.customer.address || t.addressNotRegistered}
            icon={<MapPin className="size-4" />}
          />
        </div>
      </section>

      {/* Productos */}
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="border-b border-line px-5 py-4 sm:px-6">
          <h2 className="font-semibold text-ink">
            {t.purchaseProducts}
          </h2>

          <p className="mt-1 text-xs text-muted">
            {t.productsCount.replace("{count}", String(purchase.items.length))}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-field text-xs uppercase text-muted">
              <tr>
                <th className="px-6 py-4 font-semibold">{t.product}</th>
                <th className="px-6 py-4 font-semibold">{t.unitPrice}</th>
                <th className="px-6 py-4 font-semibold">{t.quantity}</th>
                <th className="px-6 py-4 text-right font-semibold">{t.subtotal}</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line">
              {purchase.items.map((item) => (
                <tr key={item.id} className="transition hover:bg-field/40">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {item.product.image_url ? (
                        <img
                          src={item.product.image_url}
                          alt={item.product.name}
                          className="size-11 rounded-lg border border-line object-cover"
                        />
                      ) : (
                        <div className="flex size-11 items-center justify-center rounded-lg bg-field text-muted">
                          <Package className="size-5" />
                        </div>
                      )}

                      <div>
                        <p className="font-semibold text-ink">
                          {item.product.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted">
                          {item.product.brand || item.product.category || t.product}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-muted">
                    {currency(item.unit_price, locale)}
                  </td>

                  <td className="px-6 py-4 text-ink">
                    {item.quantity} {item.product.unit || t.units}
                  </td>

                  <td className="whitespace-nowrap px-6 py-4 text-right font-semibold text-ink">
                    {currency(item.subtotal ?? item.quantity * item.unit_price, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end border-t border-line bg-field/40 px-6 py-5">
          <div className="w-full space-y-2 sm:w-64">
            <div className="flex items-center justify-between text-sm text-muted">
              <span>{t.totalProducts}</span>
              <span>{purchase.items.length}</span>
            </div>

            <div className="flex items-center justify-between border-t border-line pt-3">
              <span className="font-semibold text-ink">{t.total}</span>
              <span className="text-xl font-bold text-primary-dark">
                {currency(purchase.total, locale)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Información del crédito */}
      {isCredit && (
        <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <CreditCard className="size-5" />
            </div>

            <div>
              <h2 className="font-semibold text-ink">
                {t.financingInformation}
              </h2>
              <p className="text-xs text-muted">
                {t.creditConditions}
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem
              label={t.creditModality}
              value={
                purchase.credit_modality === "installments"
                  ? t.installments
                  : purchase.credit_modality === "end_of_month"
                    ? t.endOfMonth
                    : t.notSpecified
              }
            />

            <InfoItem
              label={t.financingMonths}
              value={
                purchase.financing_months
                  ? `${purchase.financing_months} ${t.months}`
                  : t.notSpecified
              }
            />

            <InfoItem
              label={t.expectedPaymentDate}
              value={date(purchase.expected_payment_date, locale)}
              icon={<CalendarDays className="size-4" />}
            />
          </div>
        </section>
      )}

      {/* Cronograma de cuotas */}
      {isCredit && purchase.installments.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="border-b border-line px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <Clock3 className="size-5 text-primary" />

              <div>
                <h2 className="font-semibold text-ink">
                  {t.installmentSchedule}
                </h2>
                <p className="mt-1 text-xs text-muted">
                  {t.scheduledInstallments.replace("{count}", String(purchase.installments.length))}
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-field text-xs uppercase text-muted">
                <tr>
                  <th className="px-5 py-4 font-semibold">{t.number}</th>
                  <th className="px-5 py-4 font-semibold">{t.dueDate}</th>
                  <th className="px-5 py-4 font-semibold">{t.amortization}</th>
                  <th className="px-5 py-4 font-semibold">{t.interest}</th>
                  <th className="px-5 py-4 font-semibold">{t.installment}</th>
                  <th className="px-5 py-4 font-semibold">{t.endingBalance}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {purchase.installments
                  .slice()
                  .sort((a, b) => a.installment_number - b.installment_number)
                  .map((installment) => (
                    <tr key={installment.id} className="hover:bg-field/40">
                      <td className="px-5 py-4 font-semibold text-ink">
                        {installment.installment_number}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-muted">
                        {date(installment.due_date, locale)}
                      </td>

                      <td className="px-5 py-4 text-ink">
                        {currency(installment.amortization, locale)}
                      </td>

                      <td className="px-5 py-4 text-muted">
                        {currency(installment.interest, locale)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-ink">
                        {currency(installment.installment_amount, locale)}
                      </td>

                      <td className="px-5 py-4 text-muted">
                        {currency(installment.ending_balance, locale)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {isCredit && purchase.installments.length === 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          <CheckCircle2 className="size-5 shrink-0" />
          {t.noInstallmentsMessage}
        </div>
      )}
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

      <p className="mt-4 text-xl font-bold tracking-tight text-ink">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted">{description}</p>
    </article>
  );
}

function InfoItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-muted">{label}</p>

      <div className="mt-1 flex items-center gap-2 text-sm font-medium text-ink">
        {icon && <span className="text-muted">{icon}</span>}
        <span>{value}</span>
      </div>
    </div>
  );
}
