import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GameVault 2.0 | Digital PC Game Storefront",
    template: "%s | GameVault 2.0",
  },
  description:
    "Next.js App Router storefront for GameVault 2.0 with INR-first pricing, curated discovery, and Supabase SSR.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-vault-bg text-vault-text`}>
        {children}
      </body>
    </html>
  );
}
