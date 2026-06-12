"use client";

import { QueryProvider } from "@/components/providers/QueryProvider";

export function ClientRootProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>{children}</QueryProvider>
  );
}
