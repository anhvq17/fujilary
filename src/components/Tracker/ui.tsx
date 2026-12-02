export function PageTitle({ eyebrow, title }: { eyebrow?: string; title: string }) {
  return <h1 className="font-impact text-2xl tracking-tight sm:text-3xl">{eyebrow ? <span className="mr-2 text-white/45">{eyebrow} ·</span> : null}{title}</h1>;
}
export function StatCard({ label, value, note, accent = false }: { label: string; value: string; note: string; accent?: boolean }) {
  return <div className={`rounded-2xl border border-white/10 p-3 sm:p-4 ${accent ? "bg-[#5f518e]" : "bg-white/5"}`}><p className="text-xs text-white/60">{label}</p><p className="mt-1 text-xl font-semibold tracking-tight text-white sm:text-2xl">{value}</p><p className="mt-1 text-xs text-white/50">{note}</p></div>;
}
