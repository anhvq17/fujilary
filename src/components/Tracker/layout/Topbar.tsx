import { useLocation } from "react-router-dom";
import { monthLabel } from "../../../utils/summary";
import { shiftMonth } from "../../../utils/date";
import type { MonthRecord } from "../../../types/payroll";
import type { TrackerSection } from "./Sidebar";

type TopbarProps = {
  month: string;
  setMonth: (month: string) => void;
  records: MonthRecord[];
  section: TrackerSection;
};

export function Topbar({ month, setMonth, records, section }: TopbarProps) {
  const location = useLocation();
  const isAllMonths = section === "dashboard" && new URLSearchParams(location.search).get("tab") !== "this";
  const showMonthPicker = section !== "history" && !isAllMonths;
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const isCurrentMonth = month === currentMonth;
  const record = records.find((item) => item.month === month);
  const status = record ? "Đã chốt" : "Chưa chốt";

  return (
    <header className="sticky top-0 z-20 flex min-h-12 items-center border-b border-white/10 bg-[#090909]/95 px-6 py-2 backdrop-blur">
      {showMonthPicker ? (
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-1">
            <button type="button" onClick={() => setMonth(shiftMonth(month, -1))} className="min-h-9 rounded-lg px-2 text-2xl leading-none text-white/75 hover:bg-white/10 hover:text-white" aria-label="Tháng trước">‹</button>
            <span className="min-w-36 text-center text-lg font-semibold text-white">{monthLabel(month)}</span>
            <button type="button" onClick={() => setMonth(shiftMonth(month, 1))} className="min-h-9 rounded-lg px-2 text-2xl leading-none text-white/75 hover:bg-white/10 hover:text-white" aria-label="Tháng sau">›</button>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-xs ${isCurrentMonth ? "bg-white/10 text-white/65" : "bg-amber-300/10 text-amber-200"}`}>
            {isCurrentMonth ? "Tháng hiện tại" : "Không phải tháng hiện tại"}
          </span>
          {!isCurrentMonth && <button type="button" onClick={() => setMonth(currentMonth)} className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-white/70 hover:bg-white/10 hover:text-white">Về tháng này</button>}
          <span className="rounded-full border border-[#5f518e]/60 px-2.5 py-1 text-xs text-[#d7cff0]">{status}</span>
        </div>
      ) : (
        <span className="text-xs text-white/40">{section === "history" ? "Lịch sử các tháng" : "Tổng quan các tháng"}</span>
      )}
    </header>
  );
}