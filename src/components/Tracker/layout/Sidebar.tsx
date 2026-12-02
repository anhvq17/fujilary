import { Link } from "react-router-dom";

export type TrackerSection = "dashboard" | "attendance" | "overtime" | "salary" | "history" | "settings";

const items: Array<{ path: string; label: string; shortLabel: string; section: TrackerSection }> = [
  { path: "/", label: "Tổng quan", shortLabel: "Tổng quan", section: "dashboard" },
  { path: "/attendance", label: "Chấm công", shortLabel: "Chấm công", section: "attendance" },
  { path: "/overtime", label: "OT", shortLabel: "OT", section: "overtime" },
  { path: "/salary", label: "Lương", shortLabel: "Lương", section: "salary" },
  { path: "/history", label: "Lịch sử", shortLabel: "Lịch sử", section: "history" },
];

export function Sidebar({ section }: { section: TrackerSection }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-52 border-r border-white/10 bg-black px-3 py-4 md:flex md:flex-col">
      <Link to="/" className="font-changa px-2 text-2xl text-white" aria-label="Về trang tổng quan">
        fuji<span className="text-[#5f518e]">lary</span>
      </Link>
      <nav className="mt-6 space-y-1" aria-label="Điều hướng chính">
        {items.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`block rounded-lg px-3 py-2 text-sm transition ${section === item.section ? "bg-[#5f518e] text-white" : "text-white/60 hover:bg-white/10 hover:text-white"}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Link
        to="/settings"
        className={`mt-auto rounded-lg px-3 py-2 text-sm transition ${section === "settings" ? "bg-[#5f518e] text-white" : "text-white/60 hover:bg-white/10 hover:text-white"}`}
      >
        Cài đặt
      </Link>
    </aside>
  );
}

export function MobileNav({ section }: { section: TrackerSection }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-white/10 bg-black/95 px-2 py-2 md:hidden" aria-label="Điều hướng trên điện thoại">
      {items.map((item) => (
        <Link key={item.path} to={item.path} className={`rounded-lg px-1 py-2 text-center text-xs transition ${section === item.section ? "text-white" : "text-white/50 hover:text-white"}`}>
          {item.shortLabel}
        </Link>
      ))}
    </nav>
  );
}
