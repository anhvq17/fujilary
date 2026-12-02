export function PageTitle({ eyebrow, title }: { eyebrow?: string; title: string }) {
  return <h1 className="font-impact text-2xl tracking-tight text-app-text sm:text-3xl">{eyebrow ? <span className="mr-2 text-app-muted">{eyebrow} ·</span> : null}{title}</h1>;
}
export function StatCard({ label, value, note, accent = false }: { label: string; value: string; note: string; accent?: boolean }) {
  return <div className={`rounded-2xl border border-app-border p-3 sm:p-4 ${accent ? "bg-app-accent text-white" : "bg-app-card"}`}><p className="text-xs text-app-muted">{label}</p><p className="mt-1 text-xl font-semibold tracking-tight text-app-text sm:text-2xl">{value}</p><p className="mt-1 text-xs text-app-muted">{note}</p></div>;
}
