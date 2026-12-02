import { MobileNav, Sidebar, type TrackerSection } from "./layout/Sidebar";
import { Topbar } from "./layout/Topbar";
import { TrackerProvider } from "./TrackerProvider";
import { useTracker } from "./useTracker";
import type { ReactNode } from "react";

export function TrackerPage({ section, children }: { section: TrackerSection; children: ReactNode }) {
  return <TrackerProvider><TrackerLayout section={section}>{children}</TrackerLayout></TrackerProvider>;
}

function TrackerLayout({ section, children }: { section: TrackerSection; children: ReactNode }) {
  useTracker();
  return <div className="min-h-screen bg-app-bg text-app-text"><Sidebar section={section} /><div className="md:ml-52"><Topbar /><main className="mx-auto w-full max-w-[1100px] px-6 py-5 pb-20">{children}</main></div><MobileNav section={section} /></div>;
}
