import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Onest } from "next/font/google";
import { getLocale } from "@/lib/i18n";
import "./globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
});

export const metadata: Metadata = {
  title: "CRM Management System",
  description: "CRM platform for customers, deals, tasks and analytics",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={`${onest.variable} h-full antialiased`}>
      <body className="relative flex min-h-full flex-col">{children}</body>
    </html>
  );
}
