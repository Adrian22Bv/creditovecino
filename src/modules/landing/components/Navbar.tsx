
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X, ChevronDown, Check } from "lucide-react";
import { useI18n, languageOptions } from "@/src/shared/i18n";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);

  const { language, setLanguage, translations } = useI18n();

  const selectedLanguage = languageOptions.find(
    (option) => option.code === language
  )!;

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    setIsMenuOpen(false);
  };

  const changeLanguage = (code: "es" | "en" | "pt") => {
    setLanguage(code);
    setIsLanguageOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/95 backdrop-blur-md">
      <nav className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <Image
            src="/images/creditovecino-logo.jpeg"
            alt="Logo de CréditoVecino"
            width={64}
            height={64}
            priority
            className="h-11 w-11 rounded-xl object-cover"
          />
          <span className="text-xl font-bold tracking-tight text-ink">
            CréditoVecino
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {[
            { label: translations.navbar.benefits, href: "benefits" },
            { label: translations.navbar.howItWorks, href: "how-it-works" },
            { label: translations.navbar.profiles, href: "profiles" },
          ].map((link) => (
            <button
              key={link.href}
              type="button"
              onClick={() => scrollToSection(link.href)}
              className="cursor-pointer text-sm font-medium text-muted transition-colors hover:text-primary-dark"
            >
              {link.label}
            </button>
          ))}

          {/* Selector de idioma */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsLanguageOpen(!isLanguageOpen)}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink transition-colors hover:bg-field"
              aria-expanded={isLanguageOpen}
              aria-label={translations.navbar.language}
            >
              <span
                className={`fi fi-${selectedLanguage.flag}`}
                aria-label={selectedLanguage.label}
              />
              <span>{selectedLanguage.code.toUpperCase()}</span>
              <ChevronDown
                size={15}
                className={`transition-transform ${
                  isLanguageOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isLanguageOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-xl">
                {languageOptions.map((option) => (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => changeLanguage(option.code)}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink transition-colors hover:bg-field"
                  >
                    <span
                      className={`fi fi-${option.flag}`}
                      aria-label={option.label}
                    />
                    <span className="flex-1 text-left">{option.label}</span>
                    {language === option.code && (
                      <Check size={16} className="text-primary-dark" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Acceso */}
          <div className="flex items-center gap-5 border-l border-line pl-6">
            <Link
              href="/login"
              className="text-sm font-semibold text-ink transition-colors hover:text-primary-dark"
            >
              {translations.navbar.login}
            </Link>

            <Link
              href="/contact"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-ink px-5 text-sm font-semibold text-white transition-all hover:bg-primary-dark"
            >
              {translations.navbar.requestAccess}
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="rounded-lg border border-line p-2 text-ink transition-colors hover:bg-field md:hidden"
          aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
        >
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Menú móvil */}
      {isMenuOpen && (
        <div className="border-t border-line bg-white px-6 py-5 shadow-lg md:hidden">
          <div className="flex flex-col gap-5">
            {[
              { label: translations.navbar.benefits, href: "benefits" },
              { label: translations.navbar.howItWorks, href: "how-it-works" },
              { label: translations.navbar.profiles, href: "profiles" },
            ].map((link) => (
              <button
                key={link.href}
                type="button"
                onClick={() => scrollToSection(link.href)}
                className="cursor-pointer text-left text-sm font-semibold text-ink hover:text-primary-dark"
              >
                {link.label}
              </button>
            ))}

            <div className="border-t border-line pt-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                {translations.navbar.language}
              </p>

              <div className="flex flex-wrap gap-2">
                {languageOptions.map((option) => (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => changeLanguage(option.code)}
                    className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                      language === option.code
                        ? "border-primary-dark bg-canvas text-primary-dark"
                        : "border-line text-ink"
                    }`}
                  >
                    <span
                      className={`fi fi-${option.flag} text-lg`}
                      aria-hidden="true"
                    />
                    {option.code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <Link
              href="/login"
              onClick={() => setIsMenuOpen(false)}
              className="text-sm font-semibold text-ink"
            >
              {translations.navbar.login}
            </Link>

            <Link
              href="/contact"
              onClick={() => setIsMenuOpen(false)}
              className="inline-flex items-center justify-center rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white"
            >
              {translations.navbar.requestAccess}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
