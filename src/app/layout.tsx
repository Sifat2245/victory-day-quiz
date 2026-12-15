import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali } from "next/font/google";
import type { ReactNode } from "react";
import { QueryProvider } from "@/providers/QueryProvider";
import "./globals.css";

const noto = Noto_Sans_Bengali({ variable: "--font-noto", subsets: ["bengali", "latin"] });

export const metadata: Metadata = {
  title: "বিজয় দিবস অলিম্পিয়াড ২০২৬ | Our Narayanganj",
  description: "মুক্তিযুদ্ধ ও বাংলাদেশের ইতিহাস নিয়ে Our Narayanganj-এর অনলাইন কুইজ। ২৫টি প্রশ্ন, ১৫ মিনিট।",
};

export const viewport: Viewport = { themeColor: "#006a4e" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn" data-scroll-behavior="smooth" className={noto.variable} suppressHydrationWarning>
      {/* browser extensions add attributes to body before React starts */}
      <body suppressHydrationWarning>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
