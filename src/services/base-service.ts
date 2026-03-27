import { createSupabaseServerClient, getCurrentUser } from "@/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export async function requireSupabase() {
  const supabase = await createSupabaseServerClient();
  if (!supabase || !isSupabaseConfigured()) {
    throw new Error("Supabase yapılandırması eksik. .env dosyasını doldurmanız gerekiyor.");
  }
  return supabase;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Bu işlem için giriş yapmalısınız.");
  }
  return user;
}
