
"use client";

import {
  ShieldCheck,
  Store,
  UsersRound,
  ArrowUpRight,
} from "lucide-react";
import { Container } from "@/src/shared/ui";
import { useI18n } from "@/src/shared/i18n";

export function Profiles() {
  const { translations } = useI18n();
  const t = translations.profiles;

  const profiles = [
    {
      icon: ShieldCheck,
      title: t.adminTitle,
      description: t.adminDescription,
      label: t.adminLabel,
      color: "bg-violet-100 text-violet-700",
    },
    {
      icon: Store,
      title: t.businessTitle,
      description: t.businessDescription,
      label: t.businessLabel,
      color: "bg-blue-100 text-blue-700",
    },
    {
      icon: UsersRound,
      title: t.customerTitle,
      description: t.customerDescription,
      label: t.customerLabel,
      color: "bg-emerald-100 text-emerald-700",
    },
  ];

  return (
    <section id="profiles" className="scroll-mt-24 bg-canvas-deep py-20 sm:py-24">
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

        <div className="grid gap-6 md:grid-cols-3">
          {profiles.map((profile) => {
            const Icon = profile.icon;

            return (
              <article
                key={profile.title}
                className="group flex flex-col rounded-2xl border border-line bg-gradient-to-br from-white to-canvas/70 p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex size-14 items-center justify-center rounded-2xl ${profile.color}`}
                  >
                    <Icon size={26} />
                  </div>

                  <ArrowUpRight
                    size={20}
                    className="text-muted transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary-dark"
                  />
                </div>

                <h3 className="mt-7 text-xl font-bold text-ink">
                  {profile.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-muted">
                  {profile.description}
                </p>

                <div className="mt-7 border-t border-line pt-5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark">
                    {profile.label}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
