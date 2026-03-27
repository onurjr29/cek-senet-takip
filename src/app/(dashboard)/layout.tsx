import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { isSupabaseConfigured } from "@/lib/env";
import { getCurrentUser } from "@/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (isSupabaseConfigured() && !user) {
    redirect("/login");
  }

  return <AppShell userEmail={user?.email}>{children}</AppShell>;
}
