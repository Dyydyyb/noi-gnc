import type { Metadata } from "next";
import { Barlow_Condensed, Montserrat, Inter } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/lib/config";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.businessName} | Oblea de GNC en el día, Prueba Hidráulica e Instalación en Necochea`,
    template: `%s | ${siteConfig.businessName}`,
  },
  description: siteConfig.description,
  keywords: [
    "oblea GNC Necochea",
    "prueba hidráulica Necochea",
    "instalación de GNC Necochea",
    "renovación de oblea en el día",
    "Noi GNC",
    "GNC Necochea",
    "cambio de válvula GNC",
    "electrónica AEB GNC",
  ],
  openGraph: {
    title: `${siteConfig.businessName} — Tu oblea de GNC, en el día`,
    description: siteConfig.description,
    type: "website",
    locale: "es_AR",
    siteName: siteConfig.businessName,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-AR"
      className={`${barlowCondensed.variable} ${montserrat.variable} ${inter.variable}`}
    >
      <body className="bg-white text-brand-dark antialiased selection:bg-brand-red selection:text-white">
        {children}
      </body>
    </html>
  );
}
