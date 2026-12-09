import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ZanoPay | Private Merchant Payments & Invoices for Zano",
  description:
    "Accept ZANO and Confidential Assets (fUSD) with zero-knowledge privacy. Generate payment links, QR codes, and embeddable merchant widgets powered by Zano Companion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#070B14] text-slate-100 antialiased selection:bg-indigo-500/30 selection:text-sky-200">
        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-indigo-600/15 blur-[130px]" />
          <div className="absolute bottom-0 right-0 h-[380px] w-[600px] rounded-full bg-sky-500/10 blur-[120px]" />
        </div>
        {children}
      </body>
    </html>
  );
}
