import Link from "next/link";

function withPage(searchParams: Record<string, string | undefined>, page: number) {
  const params = new URLSearchParams();
  Object.entries(searchParams).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  params.set("page", String(page));
  return `?${params.toString()}`;
}

export function Pagination({
  page,
  pageSize,
  total,
  searchParams,
}: {
  page: number;
  pageSize: number;
  total: number;
  searchParams: Record<string, string | undefined>;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="flex flex-col gap-3 rounded-[24px] border border-slate-200/70 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm shadow-slate-200/50 sm:flex-row sm:items-center sm:justify-between">
      <p>
        Sayfa <span className="font-semibold text-slate-900">{page}</span> / {totalPages} • Toplam kayıt: <span className="font-semibold text-slate-900">{total}</span>
      </p>
      <div className="flex items-center gap-2">
        <Link
          href={withPage(searchParams, Math.max(1, page - 1))}
          className="inline-flex h-10 items-center rounded-full border border-slate-200 px-4 font-medium text-slate-700 transition hover:border-slate-400"
        >
          Önceki
        </Link>
        <Link
          href={withPage(searchParams, Math.min(totalPages, page + 1))}
          className="inline-flex h-10 items-center rounded-full border border-slate-200 px-4 font-medium text-slate-700 transition hover:border-slate-400"
        >
          Sonraki
        </Link>
      </div>
    </div>
  );
}
