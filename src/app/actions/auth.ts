"use server";

import { redirect } from "next/navigation";
import { withMessage } from "@/app/actions/helpers";
import { requireSupabase } from "@/services/base-service";

export async function signInAction(formData: FormData) {
  const supabase = await requireSupabase();
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(withMessage("/login", { error: error.message }));
  }

  redirect(withMessage("/dashboard", { success: "Giriş başarılı." }));
}

export async function signOutAction() {
  const supabase = await requireSupabase();
  await supabase.auth.signOut();
  redirect(withMessage("/login", { success: "Çıkış yapıldı." }));
}
