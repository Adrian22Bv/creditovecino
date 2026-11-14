
"use client";

import {
  Calculator,
  CalendarCheck,
  ShieldCheck,
  ClipboardList,
  ArrowUpRight,
} from "lucide-react";
import { Container } from "@/src/shared/ui";
import { useI18n } from "@/src/shared/i18n";

export function Benefits() {
  const { translations } = useI18n();
  const t = translations.benefits;

  const benefits = [
    {
      icon: Calculator,
      title: t.interestTitle,
      description: t.interestDescription,
      color: "bg-blue-100 text-blue-700",
    },
    {
      icon: CalendarCheck,
      title: t.installmentsTitle,
      description: t.installmentsDescription,
      color: "bg-violet-100 text-violet-700",
    },
    {
      icon: ShieldCheck,
      title: t.creditTitle,
      description: t.creditDescription,
      color: "bg-emerald-100 text-emerald-700",
    },
    {
      icon: ClipboardList,
      title: t.collectionsTitle,
      description: t.collectionsDescription,
      color: "bg-orange-100 text-orange-700",
    },
  ];

  return (
    <section id="benefits" className="scroll-mt-24 bg-canvas py-20 sm:py-24">
      <Container>
        <div className="mb-12 max-w-2xl">
          <span className="text-sm font-bold uppercase tracking-wider text-primary-dark">
            {t.label}
          </span>

          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {t.title}
          </h2>

          <p className="mt-4 text-base leading-7 text-muted">
            {t.description}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.title}
                className="group rounded-2xl border border-line bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10"
              >
                <div
                  className={`flex size-14 items-center justify-center rounded-2xl ${benefit.color} transition-transform duration-300 group-hover:scale-110`}
                >
                  <Icon size={26} strokeWidth={1.9} />
                </div>

                <h3 className="mt-6 text-lg font-bold text-ink">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted">
                  {benefit.description}
                </p>

                <div className="mt-6 flex justify-end">
                  <ArrowUpRight
                    size={19}
                    className="text-primary-dark transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
