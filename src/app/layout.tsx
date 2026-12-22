import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { getLocale } from "@/lib/i18n";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "CRM Management System",
  description: "CRM platform for customers, deals, tasks and analytics",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="relative isolate flex min-h-full flex-col">
        <div className="liquid-backdrop" aria-hidden="true" />
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          focusable="false"
          className="pointer-events-none absolute"
        >
          <defs>
            <filter
              id="liquid-lens"
              x="-12%"
              y="-12%"
              width="124%"
              height="124%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.004 0.006"
                numOctaves="2"
                seed="9"
                result="lensNoise"
              />
              <feGaussianBlur in="lensNoise" stdDeviation="2.5" result="lensMap" />
              <feDisplacementMap
                in="SourceGraphic"
                in2="lensMap"
                scale="38"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
            <filter
              id="liquid-lens-soft"
              x="-10%"
              y="-10%"
              width="120%"
              height="120%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.006 0.009"
                numOctaves="2"
                seed="4"
                result="lensNoise"
              />
              <feGaussianBlur in="lensNoise" stdDeviation="2" result="lensMap" />
              <feDisplacementMap
                in="SourceGraphic"
                in2="lensMap"
                scale="16"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
        {children}
      </body>
    </html>
  );
}
