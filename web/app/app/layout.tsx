import { AppShell } from "@/components/dashboard/AppShell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
