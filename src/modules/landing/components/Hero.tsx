
"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { ProductPreview } from "./ProductPreview";
import { Container } from "@/src/shared/ui";
import { useI18n } from "@/src/shared/i18n";

export function Hero() {
  const { translations } = useI18n();
  const t = translations.hero;

  const highlights = [
    t.highlight1,
    t.highlight2,
    t.highlight3,
  ];

  return (
    <section className="relative isolate overflow-hidden bg-white">
      <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[600px] rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -left-40 -z-10 size-[500px] rounded-full bg-primary/15 blur-3xl" />

      <Container className="py-16 sm:py-24 lg:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-white/80 px-4 py-2 text-sm font-semibold text-primary-dark shadow-sm">
              <span className="size-2 rounded-full bg-success" />
              {t.badge}
            </div>

            <h1 className="mt-7 text-4xl font-extrabold leading-[1.12] tracking-tight text-ink sm:text-5xl lg:text-[3.65rem]">
              {t.title}
              <span className="block text-primary-dark">
                {t.titleHighlight}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">
              {t.description}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-dark px-7 py-4 text-sm font-bold text-white shadow-lg shadow-primary-dark/20 transition-all hover:-translate-y-0.5 hover:bg-ink"
              >
                {t.primaryButton}
                <ArrowRight size={18} />
              </Link>

              <Link
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white/80 px-7 py-4 text-sm font-semibold text-ink transition-colors hover:bg-white"
              >
                {t.secondaryButton}
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-5 gap-y-3">
              {highlights.map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-2 text-sm font-medium text-muted"
                >
                  <CheckCircle2 size={17} className="text-success" />
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-10 flex items-center gap-3 border-t border-primary/15 pt-6">
              <div className="flex size-11 items-center justify-center rounded-xl bg-white text-primary-dark shadow-sm">
                <ShieldCheck size={22} />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {t.trustTitle}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {t.trustDescription}
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-5 -z-10 rounded-[2rem] bg-primary/15 blur-2xl" />

            <div className="absolute -right-3 -top-7 z-10 hidden items-center gap-3 rounded-2xl border border-line bg-white p-4 shadow-xl sm:flex">
              <div className="flex size-10 items-center justify-center rounded-xl bg-green-50 text-success">
                <TrendingUp size={21} />
              </div>
              <div>
                <p className="text-xs text-muted">{t.floatingLabel}</p>
                <p className="text-sm font-bold text-ink">
                  {t.floatingTitle}
                </p>
              </div>
            </div>

            <ProductPreview />
          </div>
        </div>
      </Container>
    </section>
  );
}
