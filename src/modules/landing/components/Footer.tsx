
"use client";

import Image from "next/image";
import { ArrowUp } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";

export function Footer() {
  const { translations } = useI18n();
  const t = translations.footer;

  const exploreItems = [
    t.platform,
    t.questions,
    t.articles,
  ];

  const contentItems = [
    t.posts,
    t.resources,
  ];

  const legalItems = [
    t.privacy,
    t.terms,
    t.support,
    t.complaints,
  ];

  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8 lg:px-10">
        <div className="grid grid-cols-2 gap-10 lg:grid-cols-[2fr_1fr_1fr]">
          {/* Marca */}
          <div className="col-span-2 lg:col-span-1">
            <div className="inline-flex items-center gap-3">
              <Image
                src="/images/creditovecino-logo.jpeg"
                alt="CréditoVecino"
                width={44}
                height={44}
                className="rounded-lg"
              />
              <span className="text-xl font-bold">
                CréditoVecino
              </span>
            </div>

            <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">
              {t.description}
            </p>
          </div>

          {/* Explora */}
          <div>
            <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-primary">
              {t.explore}
            </h3>

            <ul className="space-y-3">
              {exploreItems.map((item) => (
                <li
                  key={item}
                  className="cursor-pointer text-xs text-white/60"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Contenido */}
          <div>
            <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-primary">
              {t.content}
            </h3>

            <ul className="space-y-3">
              {contentItems.map((item) => (
                <li
                  key={item}
                  className="cursor-pointer text-xs text-white/60"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Barra inferior */}
        <div className="mt-12 flex flex-col gap-6 border-t border-white/10 pt-7 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} CréditoVecino. {t.copyright}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
            {legalItems.map((item) => (
              <span
                key={item}
                className={`cursor-pointer text-xs ${
                  item === t.complaints
                    ? "font-semibold text-orange-400"
                    : "text-white/60"
                }`}
              >
                {item}
              </span>
            ))}

            <button
              type="button"
              onClick={() =>
                window.scrollTo({ top: 0, behavior: "smooth" })
              }
              className="ml-2 inline-flex items-center gap-2 text-xs font-bold tracking-widest text-primary transition-colors hover:text-white"
            >
              TOP
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
                <ArrowUp size={14} />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
