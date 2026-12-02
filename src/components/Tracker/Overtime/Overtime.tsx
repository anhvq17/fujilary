import { useEffect, useMemo, useState } from "react";
import { calculateOvertime, calculateOvertimeList, hasOverlappingShift } from "../../../utils/overtime";
import { formatVnd } from "../../../utils/summary";
import { standardDaysFor } from "../../../utils/attendance";
import type { OvertimeShift } from "../../../types/payroll";
import { useTracker } from "../useTracker";
import { PageTitle } from "../ui";
import { cardClass, inputClass } from "../styles";

const dayTypeLabels = { weekday: "Ngày thường", dayOff: "Ngày nghỉ", holiday: "Ngày lễ" } as const;
const chips = [["17:30", "19:30"], ["17:30", "20:00"], ["17:30", "21:00"], ["18:00", "22:00"], ["22:00", "00:00"]];
const validTime = /^([01]\d|2[0-3]):[0-5]\d$/;

export default function Overtime() {
  const { month, config, attendance, shifts, setShifts } = useTracker();
  const monthDisplay = `${month.slice(5)}/${month.slice(0, 4)}`;
  const initialDate = new Date();
  const dateInMonth = initialDate.getFullYear() + "-" + String(initialDate.getMonth() + 1).padStart(2, "0") === month;
  const [date, setDate] = useState(dateInMonth ? `${initialDate.getFullYear()}-${String(initialDate.getMonth() + 1).padStart(2, "0")}-${String(initialDate.getDate()).padStart(2, "0")}` : `${month}-01`);
  const [start, setStart] = useState(localStorage.getItem("fujilary:last-ot-start") ?? "17:30");
  const [end, setEnd] = useState(localStorage.getItem("fujilary:last-ot-end") ?? "19:30");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const standardDays = standardDaysFor(month, config);
  const calculations = useMemo(() => calculateOvertimeList(shifts, config, attendance, standardDays), [shifts, config, attendance, standardDays]);
  const preview = useMemo(() => validTime.test(start) && validTime.test(end) && start !== end ? calculateOvertime({ id: "preview", date, start, end }, config, attendance, standardDays) : null, [date, start, end, config, attendance, standardDays]);
  useEffect(() => { if (date.slice(0, 7) !== month) setDate(`${month}-01`); }, [month, date]);
  const save = () => {
    if (!validTime.test(start) || !validTime.test(end) || start === end) return setError("Giờ phải theo HH:mm và giờ kết thúc phải khác giờ bắt đầu.");
    const candidate: OvertimeShift = { id: editingId ?? String(Date.now()), date, start, end };
    if (hasOverlappingShift(candidate, shifts)) return setError("Ca mới bị trùng với ca đã có.");
    setShifts(editingId ? shifts.map((shift) => shift.id === editingId ? candidate : shift) : [...shifts, candidate]);
    localStorage.setItem("fujilary:last-ot-start", start); localStorage.setItem("fujilary:last-ot-end", end);
    setEditingId(null); setError("");
  };
  const edit = (shift: OvertimeShift) => { setDate(shift.date); setStart(shift.start); setEnd(shift.end); setEditingId(shift.id); };
  const hours = (night: boolean) => calculations.reduce((sum, item) => sum + item.segments.filter((segment) => segment.isNight === night).reduce((total, segment) => total + segment.hours, 0), 0);
  return <div className="space-y-4">
    <PageTitle title={`OT · ${monthDisplay}`} /><div className="grid items-start gap-4 xl:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.5fr)]"><div className={cardClass}><div className="flex flex-wrap gap-2">{chips.map(([chipStart, chipEnd]) => <button type="button" key={`${chipStart}-${chipEnd}`} onClick={() => { setStart(chipStart); setEnd(chipEnd); }} className="rounded-full border border-white/10 px-3 py-2 text-sm hover:border-[#5f518e]">{chipStart}–{chipEnd}</button>)}</div><div className="mt-3 grid gap-3 sm:grid-cols-4"><label className="text-sm text-white/60">Ngày<input className={`${inputClass} mt-2`} type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label><label className="text-sm text-white/60">Bắt đầu<input className={`${inputClass} mt-2`} inputMode="numeric" placeholder="HH:mm" value={start} onChange={(event) => setStart(event.target.value)} /></label><label className="text-sm text-white/60">Kết thúc<input className={`${inputClass} mt-2`} inputMode="numeric" placeholder="HH:mm" value={end} onChange={(event) => setEnd(event.target.value)} /></label><button type="button" onClick={save} className="self-end rounded-xl bg-[#5f518e] px-4 py-2.5 text-sm hover:bg-[#6e5fa4]">{editingId ? "Lưu ca sửa" : "Thêm ca OT"}</button></div>{preview && <div className="mt-3 rounded-xl border border-[#5f518e]/50 bg-[#5f518e]/10 p-4 text-sm"><p className="font-medium">Xem trước: {dayTypeLabels[preview.dayType]} · {preview.hours.toFixed(2)} giờ · {formatVnd(preview.amount)}</p><p className="mt-1 text-white/60">Ban ngày {preview.segments.filter((segment) => !segment.isNight).reduce((sum, segment) => sum + segment.hours, 0).toFixed(2)} giờ · Ban đêm {preview.segments.filter((segment) => segment.isNight).reduce((sum, segment) => sum + segment.hours, 0).toFixed(2)} giờ · Hệ số theo từng đoạn</p></div>}{error && <p className="mt-3 text-sm text-rose-300">{error}</p>}</div>
    <div className={cardClass}><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-semibold">Tổng kết tháng</h2><p className="mt-1 text-sm text-white/50">Đơn giá giờ = {formatVnd(config.baseSalary)} / ({standardDays} × 8) = {formatVnd(config.baseSalary / (standardDays * 8))}</p></div><div className="text-right text-sm text-white/60"><p>Ngày thường: {hours(false).toFixed(1)} giờ</p><p>Ban đêm: {hours(true).toFixed(1)} giờ</p><p>Tổng: {calculations.reduce((sum, item) => sum + item.hours, 0).toFixed(1)} giờ · {formatVnd(Math.round(calculations.reduce((sum, item) => sum + item.amount, 0)))}</p></div></div>{calculations.length === 0 ? <p className="mt-5 text-sm text-white/50">Chưa có ca OT trong tháng này.</p> : <div className="mt-3 space-y-2">{calculations.map((item) => <div key={item.shift.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-3"><div><p>{item.shift.date} · {item.shift.start}–{item.shift.end}</p><p className="mt-1 text-sm text-white/50">{dayTypeLabels[item.dayType]} · {item.hours.toFixed(1)} giờ · {formatVnd(item.amount)}</p></div><div className="flex gap-3 text-sm"><button type="button" onClick={() => edit(item.shift)} className="text-[#b8acd9] hover:text-white">Sửa</button><button type="button" onClick={() => setShifts(shifts.filter((shift) => shift.id !== item.shift.id))} className="text-rose-300 hover:text-rose-200">Xóa</button></div></div>)}</div>}</div>
    </div></div>;
}
