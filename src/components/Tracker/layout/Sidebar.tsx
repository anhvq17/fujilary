import { Link } from "react-router-dom";

export type TrackerSection = "dashboard" | "attendance" | "add-month" | "archive" | "settings";

const items: Array<{ path: string; label: string; section: TrackerSection }> = [
  { path: "/", label: "Tổng quan", section: "dashboard" },
  { path: "/attendance", label: "Chấm công", section: "attendance" },
  { path: "/add-month", label: "Nhập tháng cũ", section: "add-month" },
  { path: "/archive", label: "Kho lưu trữ", section: "archive" },
];

const linkClass = (active: boolean) => `block rounded-lg px-3 py-2.5 text-sm transition ${active ? "bg-app-accent text-white" : "text-app-muted hover:bg-app-card hover:text-app-text"}`;

export function Sidebar({ section }: { section: TrackerSection }) {
  return <aside className="fixed inset-y-0 left-0 z-30 hidden w-52 border-r border-app-border bg-app-bg px-3 py-4 md:flex md:flex-col">
    <Link to="/" className="block px-2 text-center font-changa text-3xl italic text-app-text" aria-label="Về trang tổng quan">fuji<span className="text-app-accent">lary</span></Link>
    <nav className="mt-6 space-y-1" aria-label="Điều hướng chính">
      {items.map((item) => <Link key={item.path} to={item.path} className={linkClass(section === item.section)}>{item.label}</Link>)}
    </nav>
    <Link to="/settings" className={`${linkClass(section === "settings")} mt-auto`}>Cài đặt</Link>
  </aside>;
}

export function MobileNav({ section }: { section: TrackerSection }) {
  const mobileItems = [...items, { path: "/settings", label: "Cài đặt", section: "settings" as const }];
  return <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-app-border bg-app-bg/95 px-1 py-2 backdrop-blur md:hidden" aria-label="Điều hướng trên điện thoại">
    {mobileItems.map((item) => <Link key={item.path} to={item.path} className={`rounded-lg px-1 py-2 text-center text-xs transition ${section === item.section ? "text-app-text" : "text-app-muted hover:text-app-text"}`}>{item.label}</Link>)}
  </nav>;
}