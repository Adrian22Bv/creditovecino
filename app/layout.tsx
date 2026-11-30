
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { themeCssVariables } from "@/src/shared/theme";
import { I18nProvider } from "@/src/shared/i18n";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://creditovecino.vercel.app"),
  title: "CréditoVecino | Controla el fiado de tu negocio",
  description:
    "Calcula intereses por día, arma cuotas por el método francés y controla el límite de crédito de cada vecino.",

  openGraph: {
    title: "CréditoVecino | Controla el fiado de tu negocio",
    description:
      "Calcula intereses por día, arma cuotas por el método francés y controla el límite de crédito de cada vecino.",
    url: "https://creditovecino.vercel.app",
    siteName: "CréditoVecino",
    images: [
      {
        url: "/images/creditovecino-logo.jpeg",
        alt: "Logo de CréditoVecino",
      },
    ],
    locale: "es_PE",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "CréditoVecino | Controla el fiado de tu negocio",
    description:
      "Controla el fiado de tu negocio con CréditoVecino.",
    images: ["/images/creditovecino-logo.jpeg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} h-full antialiased`}
      style={themeCssVariables}
    >
      <body className="min-h-full flex flex-col bg-surface font-sans text-ink">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
