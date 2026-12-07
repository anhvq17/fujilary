import { useEffect, useState } from "react";

export function Topbar() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem("fujilary:theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("fujilary:theme", theme);
    } catch {
      // Storage may be unavailable; the current theme still applies in memory.
    }
  }, [theme]);

  const lightTheme = theme === "light";

  return <header className="sticky top-0 z-20 flex min-h-12 items-center justify-end border-b border-app-border bg-app-bg/95 px-4 py-2 backdrop-blur sm:px-6">
    <button type="button" role="switch" aria-checked={lightTheme} aria-label={lightTheme ? "Chuyển sang giao diện tối" : "Chuyển sang giao diện sáng"} title={lightTheme ? "Giao diện sáng · Bấm để chuyển tối" : "Giao diện tối · Bấm để chuyển sáng"} onClick={() => setTheme(lightTheme ? "dark" : "light")} className="group flex h-7 w-12 items-center rounded-full border-2 border-app-accent bg-app-card p-0.5 transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-app-accent focus-visible:ring-offset-2 focus-visible:ring-offset-app-bg">
      <span className={`flex h-5 w-5 items-center justify-center rounded-full bg-app-accent text-white shadow-[0_0_8px_var(--app-accent)] transition-[transform,box-shadow] duration-300 group-hover:shadow-[0_0_11px_var(--app-accent)] ${lightTheme ? "translate-x-5 rotate-90" : "translate-x-0 rotate-0"}`} aria-hidden="true">
        {lightTheme ? <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></svg> : <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3 6.5 6.5 0 0 0 21 12.8Z" /></svg>}
      </span>
    </button>
  </header>;
}
