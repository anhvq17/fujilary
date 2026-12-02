import { useLocation } from "react-router-dom";
import { MobileNav, Sidebar, type TrackerSection } from "./layout/Sidebar";
import { Topbar } from "./layout/Topbar";
import { TrackerProvider } from "./TrackerProvider";
import { useTracker } from "./useTracker";
import type { ReactNode } from "react";

export function TrackerPage({ section, children }: { section: TrackerSection; children: ReactNode }) {
  return <TrackerProvider><TrackerLayout section={section}>{children}</TrackerLayout></TrackerProvider>;
}

function TrackerLayout({ section, children }: { section: TrackerSection; children: ReactNode }) {
  const { month, setMonth, records } = useTracker();
  const location = useLocation();
  const activeSection: TrackerSection = location.pathname === "/settings" ? "settings" : section;
  return <div className="min-h-screen bg-[#090909] text-white"><Sidebar section={activeSection} /><div className="md:ml-52"><Topbar month={month} setMonth={setMonth} records={records} section={activeSection} /><main className="mx-auto max-w-[1100px] px-6 py-4 pb-20">{children}</main></div><MobileNav section={activeSection} /></div>;
}
