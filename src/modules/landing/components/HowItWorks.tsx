
"use client";

import {
  UserPlus,
  ShoppingCart,
  WalletCards,
  ArrowRight,
} from "lucide-react";
import { Container } from "@/src/shared/ui";
import { useI18n } from "@/src/shared/i18n";

export function HowItWorks() {
  const { translations } = useI18n();
  const t = translations.howItWorks;

  const steps = [
    {
      number: "01",
      icon: UserPlus,
      title: t.step1Title,
      description: t.step1Description,
    },
    {
      number: "02",
      icon: ShoppingCart,
      title: t.step2Title,
      description: t.step2Description,
    },
    {
      number: "03",
      icon: WalletCards,
      title: t.step3Title,
      description: t.step3Description,
    },
  ];

  return (
    <section id="how-it-works" className="scroll-mt-24 bg-white py-20 sm:py-24">
      <Container>
        <div className="mx-auto mb-14 max-w-2xl text-center">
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

        <div className="grid gap-6 lg:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                className="group relative rounded-2xl border border-line bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary-dark transition-colors duration-300 group-hover:bg-primary/25">
                    <Icon size={26} strokeWidth={2} />
                  </div>

                  <span className="text-4xl font-extrabold tracking-tight text-primary/40">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold text-ink">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted">
                  {step.description}
                </p>

                {index !== 2 && (
                  <div className="mt-7 flex items-center gap-2 text-sm font-semibold text-primary-dark">
                    {t.nextStep}
                    <ArrowRight size={16} />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
