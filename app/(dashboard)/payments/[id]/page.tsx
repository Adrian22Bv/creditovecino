"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  LoaderCircle,
  MapPin,
  Phone,
  RefreshCw,
  UserRound,
  Wallet,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { usePaymentListDetail } from "@/src/modules/payment-lists";
import PaymentRegistrationForm from "@/src/modules/payments/components/PaymentRegistrationForm";
import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";

export default function PaymentListDetailPage() {
  const { translations, language } = useI18n();
  const t = translations.paymentListDetail;

  const params = useParams<{ id: string }>();
  const router = useRouter();

  const paymentListId = params.id;

  const [storeId, setStoreId] = useState("");
  const [storeError, setStoreError] = useState(false);

  const locale =
    language === "pt" ? "pt-BR" : language === "en" ? "en-US" : "es-PE";

  const currency = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "PEN",
    }).format(amount);

  const formatDate = (value: string | null) => {
    if (!value) return "—";

    return new Date(`${value}T00:00:00`).toLocaleDateString(locale, {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const {
    paymentList,
    isLoading,
    error,
    refresh,
  } = usePaymentListDetail(paymentListId, storeId);

  useEffect(() => {
    async function loadStore() {
      try {
        setStoreError(false);

        const store = await getCurrentUserStore();
        setStoreId(store.id);
      } catch (err) {
        console.error("Error loading store:", err);
        setStoreError(true);
      }
    }

    void loadStore();
  }, []);

  if (storeError) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <AlertCircle className="size-9 text-danger" />

        <p className="font-semibold text-ink">
          {t.storeError}
        </p>

        <button
          type="button"
          onClick={() => router.push("/payments")}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="size-4" />
          {t.backToPayments}
        </button>
      </div>
    );
  }

  if (isLoading || !storeId) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted">
          {t.loading}
        </p>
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
          onClick={() => void refresh()}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <RefreshCw className="size-4" />
          {t.retry}
        </button>
      </div>
    );
  }

  if (!paymentList) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <FileText className="size-10 text-muted" />

        <h2 className="font-semibold text-ink">
          {t.notFound}
        </h2>

        <p className="text-sm text-muted">
          {t.notFoundDescription}
        </p>

        <button
          type="button"
          onClick={() => router.push("/payments")}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="size-4" />
          {t.backToPayments}
        </button>
      </div>
    );
  }

  const totalCapital = paymentList.details.reduce(
    (total, detail) => total + detail.capital,
    0
  );

  const totalInterest = paymentList.details.reduce(
    (total, detail) => total + detail.interest,
    0
  );

  const totalAmount = totalCapital + totalInterest;
  const totalPaid = paymentList.payment?.amount ?? null;
  const lateFee = paymentList.payment?.late_fee ?? 0;

  return (
    <div className="space-y-6 pb-8">
      {/* Encabezado */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => router.push("/payments")}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            {t.backToPayments}
          </button>

          <h1 className="text-2xl font-bold text-ink">
            {t.title}
          </h1>

          <p className="mt-1 text-sm text-muted">
            {t.subtitle}
          </p>
        </div>

        <span
          className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
            paymentList.is_active
              ? "bg-emerald-50 text-emerald-700"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              paymentList.is_active ? "bg-emerald-500" : "bg-gray-400"
            }`}
          />
          {paymentList.is_active ? t.active : t.inactive}
        </span>
      </header>

      {/* Resumen */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard
          title={t.baseDebt}
          value={currency(totalAmount)}
          description={t.baseDebtDescription}
          icon={<Wallet className="size-5" />}
        />

        {totalPaid !== null && (
          <SummaryCard
            title={t.totalPaid}
            value={currency(totalPaid)}
            description={t.lateFeeDescription.replace(
              "{amount}",
              currency(lateFee)
            )}
            icon={<Wallet className="size-5" />}
          />
        )}

        <SummaryCard
          title={t.capital}
          value={currency(totalCapital)}
          description={t.capitalDescription}
          icon={<FileText className="size-5" />}
        />

        <SummaryCard
          title={t.interest}
          value={currency(totalInterest)}
          description={t.interestDescription}
          icon={<CheckCircle2 className="size-5" />}
        />

        <SummaryCard
          title={t.includedInstallments}
          value={paymentList.details.length.toString()}
          description={t.installmentsDescription}
          icon={<Clock3 className="size-5" />}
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
              {t.customerInformationDescription}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem
            label={t.fullName}
            value={paymentList.customer.full_name}
          />

          <InfoItem
            label={t.document}
            value={paymentList.customer.document_number}
          />

          <InfoItem
            label={t.phone}
            value={paymentList.customer.phone || t.notRegistered}
            icon={<Phone className="size-4" />}
          />

          <InfoItem
            label={t.address}
            value={paymentList.customer.address || t.addressNotRegistered}
            icon={<MapPin className="size-4" />}
          />
        </div>
      </section>

      {/* Información de la lista */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <CalendarDays className="size-5" />
          </div>

          <div>
            <h2 className="font-semibold text-ink">
              {t.listInformation}
            </h2>
            <p className="text-xs text-muted">
              {t.listInformationDescription}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem
            label={t.cutoffDate}
            value={formatDate(paymentList.cutoff_date)}
          />

          <InfoItem
            label={paymentList.payment ? t.actualPaymentDate : t.paymentDate}
            value={formatDate(
              paymentList.payment?.actual_payment_date ?? paymentList.payment_date
            )}
            icon={<CalendarDays className="size-4" />}
          />

          <InfoItem
            label={t.creationDate}
            value={formatDate(paymentList.created_at.split("T")[0])}
          />
        </div>
      </section>

      {/* Registro de pago */}
      {paymentList.is_active && (
        <PaymentRegistrationForm
          paymentListId={paymentList.id}
          baseAmount={totalAmount}
          onSuccess={refresh}
        />
      )}

      {/* Cuotas incluidas */}
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="border-b border-line px-5 py-4 sm:px-6">
          <h2 className="font-semibold text-ink">
            {t.installmentsTitle}
          </h2>

          <p className="mt-1 text-xs text-muted">
            {t.installmentsRegistered
              .replace("{count}", String(paymentList.details.length))}
          </p>
        </div>

        {paymentList.details.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-muted">
            {t.noInstallments}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-field text-xs uppercase text-muted">
                <tr>
                  <th className="px-5 py-4 font-semibold">{t.installment}</th>
                  <th className="px-5 py-4 font-semibold">{t.purchase}</th>
                  <th className="px-5 py-4 font-semibold">{t.dueDate}</th>
                  <th className="px-5 py-4 font-semibold">{t.interestDays}</th>
                  <th className="px-5 py-4 font-semibold">{t.capital}</th>
                  <th className="px-5 py-4 font-semibold">{t.interest}</th>
                  <th className="px-5 py-4 text-right font-semibold">{t.total}</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {paymentList.details.map((detail) => (
                  <tr key={detail.id} className="transition hover:bg-field/40">
                    <td className="px-5 py-4 font-semibold text-ink">
                      {detail.installment_number !== null
                        ? t.installmentNumber.replace(
                            "{number}",
                            String(detail.installment_number)
                          )
                        : t.noInstallment}
                    </td>

                    <td className="px-5 py-4 text-muted">
                      <span title={detail.purchase_id}>
                        {detail.purchase_id.slice(0, 8)}...
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-ink">
                      {formatDate(detail.due_date)}
                    </td>

                    <td className="px-5 py-4 text-ink">
                      {detail.interest_days}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-ink">
                      {currency(detail.capital)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-ink">
                      {currency(detail.interest)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-ink">
                      {currency(detail.capital + detail.interest)}
                    </td>
                  </tr>
                ))}
              </tbody>

              <tfoot className="border-t border-line bg-field/40">
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-4 font-semibold text-ink"
                  >
                    {t.totals}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">
                    {currency(totalCapital)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">
                    {currency(totalInterest)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right text-base font-bold text-primary-dark">
                    {currency(totalAmount)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>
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
