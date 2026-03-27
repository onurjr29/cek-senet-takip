import { LockKeyhole, Mail } from "lucide-react";
import { signInAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/shared/submit-button";
import { SetupAlert } from "@/components/shared/setup-alert";
import { isSupabaseConfigured } from "@/lib/env";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(190,24,93,0.08),_transparent_24%),linear-gradient(180deg,_#fffaf5_0%,_#eef2ff_100%)] p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[36px] border border-white/60 bg-white/80 shadow-2xl shadow-slate-300/40 backdrop-blur lg:grid-cols-[1.1fr_0.9fr]">
        <div className="bg-slate-900 p-10 text-white">
          <p className="text-xs uppercase tracking-[0.34em] text-slate-400">Finans Takip</p>
          <h1 className="mt-6 max-w-md text-4xl font-semibold leading-tight">Excel karmaşasını sade, güvenli ve hızlı bir dashboard’a taşıyın.</h1>
          <p className="mt-6 max-w-lg text-sm leading-7 text-slate-300">
            Çek, alacak, vade ve fatura süreçlerini tek ekranda yönetmek için tasarlanmış Türkçe mini ERP deneyimi.
          </p>
        </div>
        <div className="p-8 lg:p-10">
          {!isSupabaseConfigured() ? <SetupAlert /> : null}
          <h2 className="mt-6 text-2xl font-semibold text-slate-900">Giriş yap</h2>
          <p className="mt-2 text-sm text-slate-600">Yetkili hesabınızla oturum açın.</p>
          <form action={signInAction} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">E-posta</label>
              <div className="flex h-12 items-center gap-3 rounded-2xl border border-slate-200 px-4">
                <Mail className="h-4 w-4 text-slate-400" />
                <input type="email" name="email" required className="w-full bg-transparent text-sm outline-none" />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Şifre</label>
              <div className="flex h-12 items-center gap-3 rounded-2xl border border-slate-200 px-4">
                <LockKeyhole className="h-4 w-4 text-slate-400" />
                <input type="password" name="password" required className="w-full bg-transparent text-sm outline-none" />
              </div>
            </div>
            <SubmitButton label="Giriş yap" pendingLabel="Giriş yapılıyor..." />
          </form>
        </div>
      </div>
    </div>
  );
}
