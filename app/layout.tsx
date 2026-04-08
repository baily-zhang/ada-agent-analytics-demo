import type { Metadata } from "next";
import { ReactNode } from "react";

import "@/app/globals.css";
import { AppFrame } from "@/components/app-frame";
import { DashboardStoreProvider } from "@/lib/state/dashboard-store";

export const metadata: Metadata = {
  title: "Ada-style Agent Analytics",
  description: "Manager-facing AI agent performance demo for Ada-style product storytelling.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <DashboardStoreProvider>
          <AppFrame>{children}</AppFrame>
        </DashboardStoreProvider>
      </body>
    </html>
  );
}
