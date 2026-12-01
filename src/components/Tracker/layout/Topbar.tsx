import { Link } from "react-router-dom";
import { monthLabel } from "../../../utils/summary";
import { shiftMonth } from "../../../utils/date";

export function Topbar({ month, setMonth }: { month: string; setMonth: (month: string) => void }) {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#090909]/95 px-5 py-4 backdrop-blur sm:px-8">
      <span className="hidden text-sm text-white/50 sm:block">My Salary Tracker</span>
      <div className="ml-auto flex items-center gap-2">
        <button type="button" onClick={() => setMonth(shiftMonth(month, -1))} className="rounded-lg px-3 py-2 text-lg text-white/70 hover:bg-white/10 hover:text-white" aria-label="Tháng trước">‹</button>
        <span className="min-w-32 text-center text-sm text-white">{monthLabel(month)}</span>
        <button type="button" onClick={() => setMonth(shiftMonth(month, 1))} className="rounded-lg px-3 py-2 text-lg text-white/70 hover:bg-white/10 hover:text-white" aria-label="Tháng sau">›</button>
        <button type="button" onClick={() => setMonth(new Date().getFullYear() + "-" + String(new Date().getMonth() + 1).padStart(2, "0"))} className="hidden rounded-lg border border-white/10 px-3 py-2 text-xs text-white/70 hover:bg-white/10 hover:text-white sm:block">Tháng này</button>
        <Link to="/settings" className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white/70 hover:bg-white/10 hover:text-white">Cài đặt</Link>
      </div>
    </header>
  );
}

