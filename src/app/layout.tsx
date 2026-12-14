import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";

import { MobileRail } from "@/components/mobile-rail";
import { ServiceWorker } from "@/components/service-worker";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "microstockGuru", template: "%s · microstockGuru" },
  description:
    "Fast, fully editable generative design studio for stock creators: seamless patterns, PNG assets and JPG backgrounds.",
  applicationName: "microstockGuru",
  authors: [{ name: "MD Rukunujjaman Sarker" }],
  keywords: [
    "stock design",
    "seamless pattern",
    "PNG",
    "JPG",
    "microstock",
    "generative design",
  ],
  openGraph: {
    type: "website",
    siteName: "microstockGuru",
    title: "microstockGuru",
    description:
      "Seamless patterns, PNG assets and JPG backgrounds from one recipe.",
  },
  twitter: {
    card: "summary_large_image",
    title: "microstockGuru",
    description:
      "Seamless patterns, PNG assets and JPG backgrounds from one recipe.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafaf7" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0d10" },
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem("microstockguru-theme")||"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script id="theme-init" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <ThemeProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:ring-2 focus:ring-ring"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="main" className="flex flex-1 flex-col pb-20 md:pb-0">{children}</main>
          <SiteFooter />
          <MobileRail />
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
        <ServiceWorker />
      </body>
    </html>
  );
}
