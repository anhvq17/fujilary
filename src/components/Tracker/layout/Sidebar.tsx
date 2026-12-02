import { Link } from "react-router-dom";

export type TrackerSection = "dashboard" | "attendance" | "add-month" | "archive" | "settings";

type IconName = "dashboard" | "attendance" | "add-month" | "archive" | "settings" | "collapse";

type NavigationItem = {
  path: string;
  label: string;
  section: TrackerSection;
  icon: IconName;
};

const items: NavigationItem[] = [
  { path: "/", label: "Tổng quan", section: "dashboard", icon: "dashboard" },
  { path: "/attendance", label: "Chấm công", section: "attendance", icon: "attendance" },
  { path: "/add-month", label: "Nhập tháng", section: "add-month", icon: "add-month" },
  { path: "/archive", label: "Kho lưu trữ", section: "archive", icon: "archive" },
];

function NavigationIcon({ name }: { name: IconName }) {
  const commonProps = { className: "h-5 w-5 shrink-0", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (name === "dashboard") return <svg {...commonProps}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>;
  if (name === "attendance") return <svg {...commonProps}><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 9h18M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01" /></svg>;
  if (name === "add-month") return <svg {...commonProps}><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 9h18M12 13v5M9.5 15.5h5" /></svg>;
  if (name === "archive") return <svg {...commonProps}><path d="M4 7h16v13H4zM3 4h18v3H3zM9 11h6M9 15h6" /></svg>;
  if (name === "settings") return <svg {...commonProps}><path d="m9.7 3.4.7-1.4h3.2l.7 1.4 1.6.9 1.5-.3L19 5.6l-.3 1.5.9 1.6 1.4.7v3.2l-1.4.7-.9 1.6.3 1.5-1.6 1.6-1.5-.3-1.6.9-.7 1.4h-3.2l-.7-1.4-1.6-.9-1.5.3-1.6-1.6.3-1.5-.9-1.6L3 12.6V9.4l1.4-.7.9-1.6L5 5.6l1.6-1.6 1.5.3 1.6-.9Z" /><circle cx="12" cy="11" r="3" /></svg>;
  return <svg {...commonProps}><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
}

const linkClass = (active: boolean, collapsed: boolean) => ["group flex min-h-11 items-center rounded-lg text-sm transition-all duration-300 ease-out", collapsed ? "justify-center px-2" : "gap-3 px-3", active ? "bg-app-accent text-app-text" : "text-app-muted hover:bg-app-card hover:text-app-text"].join(" ");

export function Sidebar({ section, collapsed, onToggle }: { section: TrackerSection; collapsed: boolean; onToggle: () => void }) {
  return <aside className={`fixed inset-y-0 left-0 z-30 hidden border-r border-app-border bg-app-bg px-3 py-4 transition-[width] duration-300 ease-out md:flex md:flex-col ${collapsed ? "w-20" : "w-52"}`}>
    <div className={`flex ${collapsed ? "flex-col gap-2" : "items-center justify-between gap-2"}`}>
      <Link to="/" className="min-w-0 overflow-hidden px-1 text-center font-changa text-3xl italic text-app-text transition-all duration-300" aria-label="Về trang tổng quan" title="Tổng quan">
        <span className={collapsed ? "hidden" : "inline"}>fuji<span className="text-app-accent">lary</span></span>
        <span className={collapsed ? "inline text-app-text" : "hidden"}>fuji</span>
      </Link>
    </div>
    <nav className="mt-7 space-y-1" aria-label="Điều hướng chính">
      {items.map((item) => <Link key={item.path} to={item.path} className={linkClass(section === item.section, collapsed)} aria-label={item.label} title={item.label}>
        <NavigationIcon name={item.icon} />
        <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>{item.label}</span>
      </Link>)}
    </nav>
    <Link to="/settings" className={`${linkClass(section === "settings", collapsed)} mt-auto`} aria-label="Cài đặt" title="Cài đặt">
      <NavigationIcon name="settings" />
      <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>Cài đặt</span>
    </Link>
    <button type="button" onClick={onToggle} className={`mt-2 flex h-11 items-center rounded-lg text-app-muted transition hover:bg-app-card hover:text-app-text ${collapsed ? "w-full justify-center" : "gap-3 px-3"}`} aria-label={collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"} title={collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}>
      <NavigationIcon name="collapse" />
      <span className={`overflow-hidden whitespace-nowrap text-sm transition-all duration-300 ${collapsed ? "w-0 opacity-0" : "w-auto opacity-100"}`}>{collapsed ? "" : "Thu gọn"}</span>
    </button>
  </aside>;
}

export function MobileNav({ section }: { section: TrackerSection }) {
  const mobileItems = [...items, { path: "/settings", label: "Cài đặt", section: "settings" as const, icon: "settings" as const }];
  return <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-app-border bg-app-bg/95 px-1 py-2 backdrop-blur md:hidden" aria-label="Điều hướng trên điện thoại">
    {mobileItems.map((item) => <Link key={item.path} to={item.path} className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1 text-center text-[11px] transition ${section === item.section ? "bg-app-accent text-app-text" : "text-app-muted hover:text-app-text"}`} aria-label={item.label} title={item.label}>
      <NavigationIcon name={item.icon} />
      <span>{item.label}</span>
    </Link>)}
  </nav>;
}
