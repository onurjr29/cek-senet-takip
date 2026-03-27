import Link from "next/link";
import { Building2 } from "lucide-react";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { signOutAction } from "@/app/actions/auth";

export function AppShell({ children, userEmail }: { children: React.ReactNode; userEmail?: string | null }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(12,74,110,0.09),_transparent_28%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)]">
      <div className="mx-auto grid min-h-screen max-w-[1600px] gap-6 p-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:p-6">
        <aside className="rounded-[32px] border border-white/60 bg-white/80 p-5 shadow-xl shadow-slate-200/50 backdrop-blur">
          <Link href="/dashboard" className="flex items-center gap-3 rounded-2xl bg-slate-900 px-4 py-4 text-white">
            <div className="rounded-2xl bg-white/10 p-2">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-300">Finans Takip</p>
              <p className="text-sm font-semibold">Mini ERP Paneli</p>
            </div>
          </Link>
          <div className="mt-6">
            <SidebarNav />
          </div>
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
            <p className="font-semibold text-slate-700">Oturum</p>
            <p className="mt-1 break-all">{userEmail ?? "Demo görünüm"}</p>
            <form action={signOutAction} className="mt-4">
              <button className="text-sm font-semibold text-slate-700 underline-offset-4 hover:underline">Çıkış yap</button>
            </form>
          </div>
        </aside>
        <main className="space-y-6">{children}</main>
      </div>
    </div>
  );
}
