import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { attendanceStats, standardDaysFor } from "../../../utils/attendance";
import { calculateOvertime, hasOverlappingShift } from "../../../utils/overtime";
import { shiftMonth } from "../../../utils/date";
import type { DayType, OvertimeShift } from "../../../types/payroll";
import { useTracker } from "../useTracker";
import { PageTitle } from "../ui";
import { cardClass, inputClass } from "../styles";
import { formatHours } from "../../../utils/summary";

const labels: Record<DayType, string> = { unentered: "Chưa nhập", office: "Văn phòng", remote: "Remote", leave: "Nghỉ phép", unpaid: "Nghỉ không lương", holiday: "Ngày lễ", off: "Nghỉ" };
const colors: Record<DayType, string> = { unentered: "border-app-border bg-app-card", office: "border-emerald-400/40 bg-emerald-400/10", remote: "border-sky-400/40 bg-sky-400/10", leave: "border-amber-400/40 bg-amber-400/10", unpaid: "border-orange-400/40 bg-orange-400/10", holiday: "border-rose-400/40 bg-rose-400/10", off: "border-app-border bg-app-card" };
const modes: Array<DayType | "select"> = ["select", "office", "remote", "leave", "unpaid", "holiday", "off", "unentered"];
const modeLabels: Record<DayType | "select", string> = { select: "Chọn", ...labels };
const validTime = /^([01]\d|2[0-3]):[0-5]\d$/;

export default function Attendance() {
  const { month, setMonth, config, attendance, setAttendance, shifts, setShifts, records, setRecords, summary } = useTracker();
  const [mode, setMode] = useState<DayType | "select">("select");
  const [selectedDate, setSelectedDate] = useState(`${month}-01`);
  const [start, setStart] = useState("17:30");
  const [end, setEnd] = useState("19:30");
  const [error, setError] = useState("");
  useEffect(() => setSelectedDate(`${month}-01`), [month]);
  const monthDisplay = `${month.slice(5)}/${month.slice(0, 4)}`;
  const standardDays = standardDaysFor(month, config);
  const stats = useMemo(() => attendanceStats(attendance), [attendance]);
  const selectedDay = attendance.find((day) => day.date === selectedDate);
  const selectedShifts = shifts.filter((shift) => shift.date === selectedDate);
  const first = new Date(`${month}-01T12:00:00`);
  const leading = (first.getDay() + 6) % 7;
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const setDay = (date: string) => {
    setSelectedDate(date);
    const selectedMode = mode === "select" ? "office" : mode;
    setAttendance(attendance.map((day) => day.date === date ? { ...day, dayType: selectedMode, parkingSessions: selectedMode === "office" ? (day.parkingSessions ?? 1) : 0 } : day));
  };
  const setToday = (dayType: "office" | "remote") => {
    if (todayKey.startsWith(month)) setAttendance(attendance.map((day) => day.date === todayKey ? { ...day, dayType, parkingSessions: dayType === "office" ? 1 : 0 } : day));
  };
  const addShift = () => {
    if (!validTime.test(start) || !validTime.test(end) || start === end) return setError("Giờ phải theo HH:mm và giờ kết thúc phải khác giờ bắt đầu.");
    const candidate: OvertimeShift = { id: String(Date.now()), date: selectedDate, start, end };
    if (hasOverlappingShift(candidate, shifts)) return setError("Ca mới bị trùng với ca đã có.");
    setShifts([...shifts, candidate]);
    setError("");
  };
  const closeMonth = () => {
    const existing = records.some((record) => record.month === month);
    if (existing && !window.confirm("Tháng này đã có trong kho. Ghi đè bản ghi?")) return;
    const officialDays = stats.workedDays;
    const record = { month, source: "tracked" as const, officialDays, leaveDays: stats.leaveDays + stats.holidayDays, otHours: summary.otHours, remoteDays: summary.remoteDays, parkingSessions: summary.parkingSessions, baseByDays: summary.baseSalary, otPay: summary.otPay, parking: summary.parking, otherAllowances: summary.otherAllowances, bhxh: summary.bhxh, pit: 0, gross: summary.grossIncome, net: summary.netSalary, attendance: [...attendance], shifts: [...shifts], actualSalary: undefined, note: "", status: "pending" as const, updatedAt: new Date().toISOString(), snapshot: summary };
    setRecords([...records.filter((item) => item.month !== month), record]);
  };
  const dayCalculation = selectedShifts[0] ? calculateOvertime(selectedShifts[0], config, attendance, standardDays) : null;
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><PageTitle title={`Chấm công · Tháng ${monthDisplay}`} /><div className="flex items-center gap-1 rounded-xl border border-app-border bg-app-card p-1"><button type="button" className="px-2 text-2xl" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Tháng trước">‹</button><strong className="min-w-28 text-center">{monthDisplay}</strong><button type="button" className="px-2 text-2xl" onClick={() => setMonth(shiftMonth(month, 1))} aria-label="Tháng sau">›</button>{month !== `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}` && <button type="button" className="ml-2 rounded-lg bg-app-accent px-2 py-1 text-xs" onClick={() => setMonth(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`)}>Tháng này</button>}</div></div>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
      <section className={cardClass}><div className="flex flex-wrap gap-1.5">{modes.map((item) => <button key={item} type="button" aria-pressed={mode === item} onClick={() => setMode(item)} className={`rounded-full border px-2.5 py-1 text-xs ${mode === item ? "border-white bg-app-accent text-white" : (item === "select" ? "border-app-border bg-app-card" : colors[item]) + " text-app-text"}`}>{modeLabels[item]}</button>)}<button type="button" className="rounded-lg border border-app-border px-2 py-1 text-xs" onClick={() => setAttendance(attendance.map((day) => { const weekday = new Date(`${day.date}T12:00:00`).getDay(); return weekday >= 1 && weekday <= 5 && day.dayType === "unentered" ? { ...day, dayType: "office" as const, parkingSessions: 1 } : day; }))}>T2–T6 → Văn phòng</button><button type="button" className="rounded-lg border border-app-border px-2 py-1 text-xs" onClick={() => setAttendance(attendance.map((day) => ({ ...day, dayType: new Date(`${day.date}T12:00:00`).getDay() % 6 === 0 ? "off" as const : "unentered" as const, parkingSessions: 0, note: "" })))}>Xóa tháng</button></div><div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs text-app-muted">{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day) => <span key={day}>{day}</span>)}{Array.from({ length: leading }).map((_, index) => <span key={`empty-${index}`} />)}{attendance.map((day) => <button key={day.date} type="button" onClick={() => setDay(day.date)} className={`relative min-h-16 rounded-lg border p-1.5 text-left text-xs ${colors[day.dayType]} ${day.date === todayKey ? "ring-2 ring-app-accent" : ""} ${day.date === selectedDate ? "outline outline-1 outline-app-accent" : ""}`}><span className="block font-semibold text-app-text">{Number(day.date.slice(-2))}</span><span className="block truncate text-app-muted">{labels[day.dayType]}</span>{shifts.some((shift) => shift.date === day.date) && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-app-accent" />}{day.dayType === "office" && <label className="mt-1 flex items-center gap-1 text-[11px] text-app-muted" onClick={(event) => event.stopPropagation()}><input type="checkbox" checked={(day.parkingSessions ?? 1) > 0} onChange={(event) => setAttendance(attendance.map((item) => item.date === day.date ? { ...item, parkingSessions: event.target.checked ? 1 : 0 } : item))} /> Xe</label>}</button>)}</div><div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-app-muted"><span>Văn phòng {stats.workedDays - stats.remoteDays}</span><span>Remote {stats.remoteDays}</span><span>Phép {stats.leaveDays}</span><span>Không lương {stats.unpaidDays}</span><span>Lễ {stats.holidayDays}</span><span>Xe {stats.parkingSessions}</span><span>Đã nhập {stats.workedDays + stats.leaveDays + stats.holidayDays}/{standardDays}</span></div><div className="mt-3 flex flex-wrap gap-2"><button type="button" className="rounded-lg border border-app-border px-2 py-1 text-xs" onClick={() => setToday("office")}>Hôm nay: Văn phòng</button><button type="button" className="rounded-lg border border-app-border px-2 py-1 text-xs" onClick={() => setToday("remote")}>Hôm nay: Remote</button></div></section>
      <aside className={`${cardClass} space-y-3`}><div><h2 className="font-semibold">Ngày {selectedDate}</h2><p className="text-xs text-app-muted">{selectedDay ? labels[selectedDay.dayType] : "Chưa nhập"}</p></div>{selectedDay?.dayType === "office" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={(selectedDay.parkingSessions ?? 1) > 0} onChange={(event) => setAttendance(attendance.map((day) => day.date === selectedDate ? { ...day, parkingSessions: event.target.checked ? 1 : 0 } : day))} /> Gửi xe</label>}<div className="border-t border-app-border pt-3"><h3 className="text-sm font-semibold">Ca OT trong ngày</h3>{selectedShifts.map((shift) => <div key={shift.id} className="mt-2 flex justify-between text-sm"><span>{shift.start}–{shift.end}</span><button type="button" className="text-app-danger" onClick={() => setShifts(shifts.filter((item) => item.id !== shift.id))}>Xóa</button></div>)}<div className="mt-3 grid grid-cols-2 gap-2"><input className={inputClass} value={start} onChange={(event) => setStart(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addShift()} placeholder="HH:mm" aria-label="Giờ bắt đầu" /><input className={inputClass} value={end} onChange={(event) => setEnd(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addShift()} placeholder="HH:mm" aria-label="Giờ kết thúc" /></div><div className="mt-2 flex flex-wrap gap-1">{[["17:30", "19:30"], ["17:30", "20:00"], ["17:30", "21:00"], ["18:00", "22:00"], ["22:00", "00:00"]].map(([from, to]) => <button type="button" key={`${from}-${to}`} className="rounded-full border border-app-border px-2 py-1 text-xs" onClick={() => { setStart(from); setEnd(to); }}>{from}–{to}</button>)}</div>{dayCalculation && <p className="mt-2 text-xs text-app-muted">{dayCalculation.dayType} · {formatHours(dayCalculation.hours)} giờ · {formatHours(dayCalculation.segments.filter((segment) => segment.isNight).reduce((sum, segment) => sum + segment.hours, 0))} giờ đêm · {Math.round(dayCalculation.amount).toLocaleString("vi-VN")}</p>}<button type="button" className="mt-2 w-full rounded-lg bg-app-accent px-3 py-2 text-sm" onClick={addShift}>Thêm ca OT</button>{error && <p className="mt-1 text-xs text-app-danger">{error}</p>}</div><div className="border-t border-app-border pt-3"><h3 className="text-sm font-semibold">Tổng kết tháng</h3><p className="mt-1 text-xs text-app-muted">Công {stats.workedDays + stats.leaveDays + stats.holidayDays}/{standardDays} · Xe {summary.parkingSessions} · OT {formatHours(summary.otHours)} giờ</p><p className="mt-2 text-2xl font-impact text-app-text">{Math.round(summary.netSalary).toLocaleString("vi-VN")}</p><p className="text-xs text-app-muted">Ước tính thực lĩnh · Đơn giá giờ {Math.round(config.baseSalary / (standardDays * config.standardHoursPerDay)).toLocaleString("vi-VN")}</p><button type="button" className="mt-3 w-full rounded-lg border border-app-accent px-3 py-2 text-sm text-app-text" onClick={closeMonth}>Chốt tháng này → Lưu vào kho</button><Link className="mt-2 block text-center text-xs text-app-muted hover:text-app-text" to="/archive">Xem kho lưu trữ</Link></div></aside>
    </div>
  </div>;
}
