import type { Metadata } from "next";
import "./globals.css";
import { STORE_NAME, STORE_TAGLINE } from "@/lib/constants";

export const metadata: Metadata = {
  title: {
    default: `${STORE_NAME} — ${STORE_TAGLINE}`,
    template: `%s | ${STORE_NAME}`,
  },
  description:
    "Full-stack Next.js e-commerce storefront for curated electronics, modern fashion, and home living essentials.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
