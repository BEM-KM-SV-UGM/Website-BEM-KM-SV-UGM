import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import PublicShell from "@/components/layout/PublicShell";
import TopProgressBar from "@/components/layout/TopProgressBar";
import { siteConfig } from "@/config/site";
import { getSiteSettings } from "@/lib/site-settings";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

// Font utama seluruh aplikasi (design system: docs/design.md).
// Variable --font-plus-jakarta-sans dipakai oleh --font-sans di globals.css.
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

// Root layout seluruh aplikasi: metadata, struktur HTML, dan global layout.
// Jangan menaruh UI khusus halaman tertentu di sini.

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${siteConfig.shortName} | ${siteConfig.name} Sekolah Vokasi UGM`,
    template: `%s | ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.shortName,
  keywords: [
    "BEM KM SV UGM",
    "BEM Sekolah Vokasi UGM",
    "Badan Eksekutif Mahasiswa Sekolah Vokasi",
    "Vokasipedia",
    "Universitas Gadjah Mada",
  ],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: siteConfig.shortName,
    title: `${siteConfig.shortName} | ${siteConfig.name}`,
    description: siteConfig.description,
    images: [{ url: "/icons/Logo.webp", alt: `Logo ${siteConfig.shortName}` }],
  },
  twitter: {
    card: "summary",
    title: `${siteConfig.shortName} | ${siteConfig.name}`,
    description: siteConfig.description,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icons/icon-96.png", type: "image/png", sizes: "96x96" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/favicon.png", type: "image/png", sizes: "64x64" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
};

export default async function RootLayout({ children }) {
  const siteSettings = await getSiteSettings();

  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body>
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        <PublicShell
          navbar={<Navbar siteSettings={siteSettings} />}
          footer={<Footer settings={siteSettings} />}
        >
          {children}
        </PublicShell>
      </body>
    </html>
  );
}
