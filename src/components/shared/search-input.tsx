export function SearchInput({ name = "search", defaultValue, placeholder }: { name?: string; defaultValue?: string; placeholder: string }) {
  return (
    <input
      type="search"
      name={name}
      defaultValue={defaultValue}
      placeholder={placeholder}
      className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm outline-none ring-0 placeholder:text-slate-400 focus:border-slate-400"
    />
  );
}
