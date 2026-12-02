import { MobileNav, Sidebar, type TrackerSection } from "./layout/Sidebar";
import { Topbar } from "./layout/Topbar";
import { TrackerProvider } from "./TrackerProvider";
import { useTracker } from "./useTracker";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

const SIDEBAR_STORAGE_KEY = "fujilary:sidebar-collapsed";

export function TrackerPage({ section, children }: { section: TrackerSection; children: ReactNode }) {
  return <TrackerProvider><TrackerLayout section={section}>{children}</TrackerLayout></TrackerProvider>;
}

function TrackerLayout({ section, children }: { section: TrackerSection; children: ReactNode }) {
  useTracker();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Storage may be unavailable; the in-memory state still works.
    }
  }, [collapsed]);

  return <div className="min-h-screen overflow-x-hidden bg-app-bg text-app-text">
    <Sidebar section={section} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
    <div className={`min-w-0 transition-[margin] duration-300 ease-out ${collapsed ? "md:ml-20" : "md:ml-52"}`}>
      <Topbar />
      <main className="mx-auto w-full max-w-[1100px] min-w-0 px-4 py-5 pb-20 sm:px-6">{children}</main>
    </div>
    <MobileNav section={section} />
  </div>;
}
