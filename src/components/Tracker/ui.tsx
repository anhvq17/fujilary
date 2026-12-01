export function PageTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return <div><p className="text-sm text-[#b8acd9]">{eyebrow}</p><h1 className="mt-1 font-impact text-4xl tracking-tight sm:text-5xl">{title}</h1></div>;
}
export function StatCard({ label, value, note, accent = false }: { label: string; value: string; note: string; accent?: boolean }) {
  return <div className={`rounded-3xl border border-white/10 p-5 sm:p-6 ${accent ? "bg-[#5f518e]" : "bg-white/5"}`}><p className="text-sm text-white/60">{label}</p><p className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{value}</p><p className="mt-2 text-xs text-white/50">{note}</p></div>;
}

