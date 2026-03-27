export function SetupAlert() {
  return (
    <div className="rounded-[24px] border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
      Supabase bağlantısı henüz tanımlı değil. `.env.local` içine `NEXT_PUBLIC_SUPABASE_URL` ve `NEXT_PUBLIC_SUPABASE_ANON_KEY` ekleyip SQL şemasını çalıştırdığınızda uygulama canlı veriyle çalışacaktır.
    </div>
  );
}
