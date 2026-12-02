import type { DayType } from "../../../types/payroll";
export const labels: Record<DayType, { short: string; className: string }> = {
  unentered: { short: "–", className: "bg-app-card text-app-muted" }, office: { short: "VP", className: "bg-emerald-400/20 text-emerald-300" }, remote: { short: "R", className: "bg-sky-400/20 text-sky-300" }, leave: { short: "P", className: "bg-amber-400/20 text-amber-300" }, unpaid: { short: "K", className: "bg-orange-400/20 text-orange-300" }, holiday: { short: "L", className: "bg-rose-400/20 text-rose-300" }, off: { short: "N", className: "bg-app-card text-app-muted" },
};
