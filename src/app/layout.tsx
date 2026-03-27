import type { Metadata } from "next";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { ToastFromSearchParams } from "@/components/shared/toast-from-search-params";
import "./globals.css";

export const metadata: Metadata = {
  title: "Finans Takip Platformu",
  description: "Çek, alacak ve fatura takibi için profesyonel mini ERP deneyimi.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body>
        <Suspense fallback={null}>
          <ToastFromSearchParams />
        </Suspense>
        <Toaster richColors position="top-right" />
        {children}
      </body>
    </html>
  );
}
