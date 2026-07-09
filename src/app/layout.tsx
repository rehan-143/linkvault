import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/session-provider";
import { ToastProvider } from "@/components/toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "LinkVault — Branded short links with real analytics",
    template: "%s · LinkVault",
  },
  description:
    "Create branded short links and see exactly who clicks, when, and from where. Built for teams who need link analytics without the bloat.",
  openGraph: {
    title: "LinkVault — Branded short links with real analytics",
    description:
      "Create branded short links and see exactly who clicks, when, and from where.",
    url: appUrl,
    siteName: "LinkVault",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LinkVault — Branded short links with real analytics",
    description:
      "Create branded short links and see exactly who clicks, when, and from where.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`}>
      <body>
        <SessionProvider>
          <ToastProvider>{children}</ToastProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
