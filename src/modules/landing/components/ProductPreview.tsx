
"use client";

import {
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  Wallet,
  Users,
  TrendingUp,
} from "lucide-react";
import { useI18n } from "@/src/shared/i18n";

export function ProductPreview() {
  const { translations } = useI18n();
  const t = translations.productPreview;

  const payments = [
    {
      name: "María López",
      date: t.date1,
      amount: "S/ 180",
      initials: "ML",
    },
    {
      name: "José Pérez",
      date: t.date2,
      amount: "S/ 250",
      initials: "JP",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[600px] overflow-hidden rounded-2xl border border-white/80 bg-white shadow-2xl shadow-primary-dark/15">
      <div className="bg-gradient-to-br from-primary-dark to-[#4C91C5] p-6 text-white sm:p-7">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg bg-white/15">
                <Wallet size={19} />
              </div>
              <span className="text-sm font-bold">CréditoVecino</span>
            </div>

            <h2 className="mt-6 text-xl font-bold">
              Bodega Don Lucho
            </h2>
            <p className="mt-1 text-sm text-white/75">
              {t.businessSummary}
            </p>
          </div>

          <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-medium">
            {t.demo}
          </span>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-7">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-line bg-canvas p-4">
            <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-primary/20 text-primary-dark">
              <CreditCard size={19} />
            </div>
            <p className="text-xs text-muted">{t.creditSales}</p>
            <p className="mt-1 text-xl font-bold tabular-nums text-ink sm:text-2xl">
              S/ 4,850
            </p>
          </div>

          <div className="rounded-xl border border-line bg-canvas p-4">
            <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-green-100 text-success">
              <Wallet size={19} />
            </div>
            <p className="text-xs text-muted">{t.receivable}</p>
            <p className="mt-1 text-xl font-bold tabular-nums text-ink sm:text-2xl">
              S/ 2,140
            </p>
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-ink">{t.upcomingPayments}</h3>
              <p className="mt-1 text-xs text-muted">
                {t.pendingInstallments}
              </p>
            </div>

            <div className="flex size-9 items-center justify-center rounded-lg bg-field text-primary-dark">
              <Users size={19} />
            </div>
          </div>

          <div className="divide-y divide-line">
            {payments.map((payment) => (
              <div
                key={payment.name}
                className="flex items-center justify-between gap-3 py-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary-dark">
                    {payment.initials}
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {payment.name}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                      <CalendarDays size={13} />
                      {t.due} {payment.date}
                    </p>
                  </div>
                </div>

                <p className="text-sm font-bold tabular-nums text-ink">
                  {payment.amount}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-canvas to-canvas-deep p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-white text-primary-dark shadow-sm">
              <TrendingUp size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">
                {t.clearerAccounts}
              </p>
              <p className="text-xs text-muted">
                {t.illustrativeSummary}
              </p>
            </div>
          </div>

          <ArrowUpRight size={20} className="text-primary-dark" />
        </div>
      </div>
    </div>
  );
}
