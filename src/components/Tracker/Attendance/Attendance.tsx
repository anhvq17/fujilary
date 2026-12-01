import { useMemo, useState } from "react";
import { attendanceStats, countStandardDays } from "../../../utils/attendance";
import type { DayType } from "../../../types/payroll";
import { useTracker } from "../useTracker";
import { PageTitle, StatCard } from "../ui";
import { cardClass } from "../styles";

const labels: Record<DayType, string> = { unentered: "Chưa nhập", office: "Văn phòng", remote: "Remote", leave: "Nghỉ phép", unpaid: "Nghỉ không lương", holiday: "Ngày lễ", off: "Nghỉ" };
const colors: Record<DayType, string> = { unentered: "border-white/10 bg-white/5", office: "border-emerald-400/40 bg-emerald-400/10", remote: "border-sky-400/40 bg-sky-400/10", leave: "border-amber-400/40 bg-amber-400/10", unpaid: "border-orange-400/40 bg-orange-400/10", holiday: "border-rose-400/40 bg-rose-400/10", off: "border-white/10 bg-white/5" };
const modes: DayType[] = ["office", "remote", "leave", "unpaid", "holiday", "off", "unentered"];

export default function Attendance() {
  const { month, attendance, setAttendance } = useTracker();
  const [mode, setMode] = useState<DayType>("office");
  const stats = useMemo(() => attendanceStats(attendance), [attendance]);
  const first = new Date(`${month}-01T12:00:00`);
  const leading = (first.getDay() + 6) % 7;
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const setDay = (date: string, dayType: DayType) => setAttendance(attendance.map((day) => day.date === date ? { ...day, dayType, parkingSessions: dayType === "office" ? (day.parkingSessions ?? 1) : 0 } : day));
  const fillWeekdays = () => setAttendance(attendance.map((day) => { const weekday = new Date(`${day.date}T12:00:00`).getDay(); return weekday >= 1 && weekday <= 5 && day.dayType === "unentered" ? { ...day, dayType: "office", parkingSessions: 1 } : day; }));
  const clearMonth = () => setAttendance(attendance.map((day) => { const weekday = new Date(`${day.date}T12:00:00`).getDay(); return { ...day, dayType: weekday === 0 || weekday === 6 ? "off" : "unentered", parkingSessions: 0, note: "" }; }));
  const setToday = (dayType: "office" | "remote") => setDay(todayKey, dayType);
  return <div className="space-y-6">
    <PageTitle eyebrow="Theo dõi ngày công" title="Chấm công" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><StatCard label="Văn phòng" value={String(stats.workedDays - stats.remoteDays)} note="Công đã nhập" /><StatCard label="Remote" value={String(stats.remoteDays)} note="Không tính gửi xe" /><StatCard label="Nghỉ phép" value={String(stats.leaveDays)} note="Có lương" /><StatCard label="Gửi xe" value={`${stats.parkingSessions} buổi`} note={`${stats.unpaidDays} ngày không lương`} /></div>
    <div className={cardClass}><div className="flex flex-wrap items-center gap-2"><label className="text-sm text-white/60" htmlFor="paint-mode">Chế độ tô</label><select id="paint-mode" value={mode} onChange={(event) => setMode(event.target.value as DayType)} className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-white">{modes.map((item) => <option key={item} value={item}>{labels[item]}</option>)}</select><button type="button" onClick={fillWeekdays} className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">T2–T6 chưa nhập → Văn phòng</button><button type="button" onClick={clearMonth} className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">Xóa hết tháng</button><button type="button" onClick={() => setToday("office")} className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">Hôm nay: Văn phòng</button><button type="button" onClick={() => setToday("remote")} className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">Hôm nay: Remote</button></div><div className="mt-5 grid grid-cols-7 gap-2 text-center text-xs text-white/50">{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day) => <span key={day}>{day}</span>)}{Array.from({ length: leading }).map((_, index) => <span key={`empty-${index}`} />)}{attendance.map((day) => <button type="button" key={day.date} onClick={() => setDay(day.date, mode)} className={`min-h-20 rounded-xl border p-2 text-left text-xs transition hover:border-[#5f518e] ${colors[day.dayType]} ${day.date === todayKey ? "ring-2 ring-[#5f518e]" : ""}`}><span className="block font-semibold">{Number(day.date.slice(-2))}</span><span className="mt-1 block truncate text-white/60">{labels[day.dayType]}</span>{day.dayType === "office" && <label className="mt-2 flex items-center gap-1 text-[11px] text-white/70" onClick={(event) => event.stopPropagation()}><input type="checkbox" checked={(day.parkingSessions ?? 1) > 0} onChange={(event) => setAttendance(attendance.map((item) => item.date === day.date ? { ...item, parkingSessions: event.target.checked ? 1 : 0 } : item))} /> Xe</label>}</button>)}</div><div className="mt-5 flex flex-wrap gap-2 text-xs">{modes.map((item) => <span key={item} className={`rounded-full border px-2.5 py-1 ${colors[item]}`}>{labels[item]}</span>)}</div><p className="mt-4 text-sm text-white/50">Công đã nhập: {stats.workedDays + stats.leaveDays + stats.holidayDays}/{countStandardDays(month)} ngày chuẩn · Chưa nhập không bị trừ lương.</p></div>
  </div>;
}

