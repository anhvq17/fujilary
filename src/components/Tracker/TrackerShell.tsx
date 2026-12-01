import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { defaultConfig } from "../../data/defaultConfig";
import { useLocalStorage, exportStorage, importStorage } from "../../services/storage";
import type { AttendanceDay, DayType, MonthRecord, OvertimeShift, PayrollConfig } from "../../types/payroll";
import { defaultAttendance, standardDaysFor } from "../../utils/attendance";
import { calculateOvertimeList, hasOverlappingShift } from "../../utils/overtime";
import { computeMonth } from "../../utils/salary";
import { createMonthSummary, formatVnd, monthLabel } from "../../utils/summary";

type Section = "dashboard" | "attendance" | "overtime" | "salary" | "history";
interface TrackerShellProps { section: Section; }
const purple = "#5f518e";
const navItems: Array<{ path: string; label: string; section: Section }> = [
  { path: "/", label: "Dashboard", section: "dashboard" },
  { path: "/attendance", label: "Attendance", section: "attendance" },
  { path: "/overtime", label: "Overtime", section: "overtime" },
  { path: "/salary", label: "Salary", section: "salary" },
  { path: "/history", label: "History", section: "history" },
];
const dayLabels: Record<DayType, string> = { unentered: "Chưa nhập", office: "Văn phòng", remote: "Remote", leave: "Nghỉ phép", unpaid: "Nghỉ không lương", holiday: "Ngày lễ", off: "Nghỉ" };
const dayColors: Record<DayType, string> = {
  unentered: "border-white/10 bg-white/5", office: "border-emerald-400/40 bg-emerald-400/10", remote: "border-sky-400/40 bg-sky-400/10",
  leave: "border-amber-400/40 bg-amber-400/10", unpaid: "border-orange-400/40 bg-orange-400/10", holiday: "border-rose-400/40 bg-rose-400/10", off: "border-white/10 bg-white/5",
};
const cardClass = "rounded-3xl border border-white/10 bg-white/5 p-5 sm:p-6";
const inputClass = "w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-white outline-none transition focus:border-[#5f518e]";
const currentMonth = () => new Date().toISOString().slice(0, 7);
const previousMonth = (month: string) => {
  const date = new Date(month + "-01T12:00:00");
  date.setMonth(date.getMonth() - 1);
  return date.toISOString().slice(0, 7);
};
const numberValue = (event: ChangeEvent<HTMLInputElement>) => Number(event.target.value) || 0;

const Sidebar = ({ section, onClose }: { section: Section; onClose: () => void }) => (
  <aside className="flex w-full flex-col border-b border-white/10 bg-black p-5 md:fixed md:bottom-0 md:left-0 md:top-[77px] md:w-60 md:border-b-0 md:border-r md:p-6">
    <Link to="/" onClick={onClose} className="font-changa text-3xl text-white">
      fuji<span className="text-[#5f518e]">lary</span>
    </Link>
    <nav className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-5 md:block md:space-y-2">
      {navItems.map((item) => (
        <Link key={item.path} to={item.path} onClick={onClose} className={"block rounded-xl px-3 py-2.5 text-sm transition " + (section === item.section ? "bg-[#5f518e] text-white" : "text-white/60 hover:bg-white/10 hover:text-white")}>
          {item.label}
        </Link>
      ))}
    </nav>
  </aside>
);

const Topbar = ({ month, setMonth, onMenu }: { month: string; setMonth: (month: string) => void; onMenu: () => void }) => {
  const moveMonth = (amount: number) => {
    const date = new Date(month + "-01T12:00:00");
    date.setMonth(date.getMonth() + amount);
    setMonth(date.toISOString().slice(0, 7));
  };
  return (
    <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-8 md:px-10">
      <button type="button" onClick={onMenu} className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white md:hidden" aria-label="Mở menu">Menu</button>
      <div className="hidden text-sm text-white/50 md:block">My Salary Tracker</div>
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-1">
        <button type="button" onClick={() => moveMonth(-1)} className="rounded-lg px-2 py-1 text-white/70 hover:bg-white/10" aria-label="Tháng trước">‹</button>
        <span className="min-w-24 text-center text-sm text-white">{monthLabel(month)}</span>
        <button type="button" onClick={() => moveMonth(1)} className="rounded-lg px-2 py-1 text-white/70 hover:bg-white/10" aria-label="Tháng sau">›</button>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, note }: { label: string; value: string; note: string }) => (
  <div className={cardClass}>
    <p className="text-sm text-white/50">{label}</p>
    <p className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{value}</p>
    <p className="mt-2 text-xs text-white/40">{note}</p>
  </div>
);

const Dashboard = ({ month, config, summary, shifts, attendance, records }: { month: string; config: PayrollConfig; summary: ReturnType<typeof computeMonth>; shifts: OvertimeShift[]; attendance: AttendanceDay[]; records: MonthRecord[] }) => {
  const calculated = calculateOvertimeList(shifts, config, attendance, standardDaysFor(month, config));
  const previous = records.find((record) => record.month === previousMonth(month))?.snapshot;
  const compare = (value: number, old: number | undefined) => old === undefined ? "Chưa có tháng trước" : (value >= old ? "▲ " : "▼ ") + formatVnd(Math.abs(value - old)) + " so với tháng trước";
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-[#5f518e]">Tổng quan tháng</p>
        <h1 className="mt-1 font-impact text-4xl tracking-tight sm:text-5xl">{monthLabel(month)}</h1>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Lương dự kiến tháng này" value={formatVnd(summary.grossIncome)} note={compare(summary.grossIncome, previous?.grossIncome)} />
        <StatCard label="Thực lĩnh sau khấu trừ" value={formatVnd(summary.netSalary)} note={compare(summary.netSalary, previous?.netSalary)} />
        <StatCard label="Tổng giờ OT" value={summary.otHours.toFixed(1) + " giờ"} note={previous ? "▲/▼ theo snapshot tháng trước" : "Chưa có tháng trước"} />
        <StatCard label="Gửi xe + phụ cấp" value={formatVnd(summary.parking + summary.otherAllowances)} note={summary.parkingSessions + " buổi gửi xe"} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className={cardClass}>
          <div className="flex items-center justify-between"><h2 className="font-impact text-2xl">Thu nhập theo tháng</h2><span className="text-xs text-white/40">Dữ liệu đã lưu</span></div>
          <svg viewBox="0 0 700 220" role="img" aria-label="Biểu đồ thu nhập theo tháng" className="mt-6 h-56 w-full overflow-visible">
            <path d="M0 190 H700" stroke="#ffffff20" /><path d="M0 110 H700" stroke="#ffffff12" />
            <path d={"M0 175 L100 150 L200 160 L300 105 L400 125 L500 72 L600 95 L700 " + Math.max(25, 190 - summary.netSalary / Math.max(summary.netSalary, 1) * 150)} stroke={purple} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {[0, 1, 2, 3, 4, 5, 6].map((item) => <circle key={item} cx={item * 100} cy={item === 6 ? Math.max(25, 190 - summary.netSalary / Math.max(summary.netSalary, 1) * 150) : [175, 150, 160, 105, 125, 72, 95][item]} r="5" fill={purple} />)}
          </svg>
          <p className="text-xs text-white/40">Biểu đồ bắt đầu có dữ liệu ổn định sau khi chốt các tháng.</p>
        </div>
        <div className={cardClass}>
          <h2 className="font-impact text-2xl">Cơ cấu thu nhập</h2>
          <div className="mt-6 flex items-center gap-6">
            <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90" role="img" aria-label="Biểu đồ cơ cấu thu nhập">
              <circle cx="60" cy="60" r="43" fill="none" stroke="#ffffff12" strokeWidth="16" />
              <circle cx="60" cy="60" r="43" fill="none" stroke={purple} strokeWidth="16" strokeDasharray="200 270" strokeLinecap="round" />
              <circle cx="60" cy="60" r="43" fill="none" stroke="#ffffff80" strokeWidth="16" strokeDasharray="45 270" strokeDashoffset="-205" />
            </svg>
            <div className="space-y-3 text-sm"><p><i className="mr-2 inline-block h-2 w-2 rounded-full bg-[#5f518e]" />Lương cơ bản</p><p><i className="mr-2 inline-block h-2 w-2 rounded-full bg-white/60" />OT + phụ cấp</p><p className="text-white/40">Tỷ trọng dự tính</p></div>
          </div>
        </div>
      </div>
      <div className={cardClass}>
        <h2 className="font-impact text-2xl">Ca OT gần đây</h2>
        {calculated.length === 0 ? <p className="mt-4 text-sm text-white/50">Chưa có ca OT trong tháng này.</p> : <div className="mt-4 divide-y divide-white/10">{calculated.slice(-4).reverse().map((item) => <div key={item.shift.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><span>{item.shift.date} · {item.shift.start}–{item.shift.end}</span><span className="text-white/50">{item.hours.toFixed(1)} giờ · {formatVnd(item.amount)}</span></div>)}</div>}
      </div>
    </div>
  );
};

const Attendance = ({ attendance, setAttendance }: { attendance: AttendanceDay[]; setAttendance: (value: AttendanceDay[]) => void }) => {
  const stats = useMemo(() => ({ worked: attendance.filter((day) => day.dayType === "office" || day.dayType === "remote").length, remote: attendance.filter((day) => day.dayType === "remote").length, parking: attendance.filter((day) => day.dayType === "office").reduce((sum, day) => sum + (day.parkingSessions ?? 1), 0) }), [attendance]);
  const cycle = (day: AttendanceDay) => {
    const types: DayType[] = ["unentered", "office", "remote", "leave", "unpaid", "holiday", "off"];
    const next = types[(types.indexOf(day.dayType) + 1) % types.length];
    setAttendance(attendance.map((item) => item.date === day.date ? { ...item, dayType: next, parkingSessions: next === "office" ? (item.parkingSessions ?? 1) : 0 } : item));
  };
  return <div className="space-y-6"><div><p className="text-sm text-[#5f518e]">Theo dõi ngày công</p><h1 className="mt-1 font-impact text-4xl">Attendance</h1></div><div className="grid gap-4 sm:grid-cols-3"><StatCard label="Tổng công" value={String(stats.worked)} note="Văn phòng + remote" /><StatCard label="Ngày remote" value={String(stats.remote)} note="Không tính gửi xe" /><StatCard label="Buổi gửi xe" value={String(stats.parking)} note="Chỉ ngày văn phòng" /></div><div className={cardClass}><div className="mb-5 flex flex-wrap gap-2 text-xs">{Object.entries(dayLabels).map(([key, label]) => <span key={key} className={"rounded-full border px-2.5 py-1 " + dayColors[key as DayType]}>{label}</span>)}</div><div className="grid grid-cols-4 gap-2 sm:grid-cols-7">{attendance.map((day) => <button type="button" key={day.date} onClick={() => cycle(day)} className={"min-h-16 rounded-xl border p-2 text-left text-xs transition hover:border-[#5f518e] " + dayColors[day.dayType]}><span className="block font-semibold">{Number(day.date.slice(-2))}</span><span className="mt-1 block truncate text-white/50">{dayLabels[day.dayType]}</span></button>)}</div><p className="mt-5 text-xs text-white/40">Bấm vào ngày để chuyển loại: văn phòng → remote → nghỉ phép → ngày lễ → nghỉ.</p></div></div>;
};

const Overtime = ({ month, config, attendance, shifts, setShifts }: { month: string; config: PayrollConfig; attendance: AttendanceDay[]; shifts: OvertimeShift[]; setShifts: (value: OvertimeShift[]) => void }) => {
  const [date, setDate] = useState(month + "-01"); const [start, setStart] = useState("18:00"); const [end, setEnd] = useState("20:00"); const [error, setError] = useState("");
  const calculations = calculateOvertimeList(shifts, config, attendance, standardDaysFor(month, config));
  const addShift = (event: FormEvent) => { event.preventDefault(); const candidate = { id: Date.now().toString(), date, start, end }; if (start === end) return setError("Giờ kết thúc phải khác giờ bắt đầu."); if (hasOverlappingShift(candidate, shifts)) return setError("Ca mới bị trùng với ca đã có."); setShifts([...shifts, candidate]); setError(""); };
  return <div className="space-y-6"><div><p className="text-sm text-[#5f518e]">Ghi nhận làm thêm</p><h1 className="mt-1 font-impact text-4xl">Overtime</h1></div><div className={cardClass}><form onSubmit={addShift} className="grid gap-4 sm:grid-cols-4"><label className="text-sm text-white/60">Ngày<input className={inputClass + " mt-2"} type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label><label className="text-sm text-white/60">Bắt đầu<input className={inputClass + " mt-2"} type="time" value={start} onChange={(event) => setStart(event.target.value)} /></label><label className="text-sm text-white/60">Kết thúc<input className={inputClass + " mt-2"} type="time" value={end} onChange={(event) => setEnd(event.target.value)} /></label><button className="self-end rounded-xl bg-[#5f518e] px-4 py-2.5 font-medium text-white hover:bg-[#6e5fa4]">Thêm ca OT</button></form>{error && <p className="mt-3 text-sm text-rose-300">{error}</p>}</div><div className={cardClass}><div className="flex justify-between"><div><h2 className="font-impact text-2xl">Chi tiết tháng</h2><p className="mt-1 text-xs text-white/50">Đơn giá giờ = {formatVnd(config.baseSalary)} / ({standardDaysFor(month, config)} × 8) = {formatVnd(config.baseSalary / (standardDaysFor(month, config) * 8))}</p></div><p className="text-sm text-white/50">{calculations.reduce((sum, item) => sum + item.hours, 0).toFixed(1)} giờ · {formatVnd(calculations.reduce((sum, item) => sum + item.amount, 0))}</p></div>{calculations.length === 0 ? <p className="mt-4 text-sm text-white/50">Chưa có ca OT.</p> : <div className="mt-4 divide-y divide-white/10">{calculations.map((item) => <div key={item.shift.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p>{item.shift.date} · {item.shift.start}–{item.shift.end}</p><p className="mt-1 text-xs text-white/50">{item.dayType} · {item.segments.filter((segment) => !segment.isNight).reduce((sum, segment) => sum + segment.hours, 0).toFixed(1)} giờ ngày · {item.segments.filter((segment) => segment.isNight).reduce((sum, segment) => sum + segment.hours, 0).toFixed(1)} giờ đêm</p></div><div className="flex items-center gap-4"><span>{formatVnd(item.amount)}</span><button type="button" onClick={() => setShifts(shifts.filter((shift) => shift.id !== item.shift.id))} className="text-xs text-rose-300 hover:text-rose-200">Xóa</button></div></div>)}</div>}</div></div>;
};

const Salary = ({ month, config, setConfig, summary }: { month: string; config: PayrollConfig; setConfig: (value: PayrollConfig) => void; summary: ReturnType<typeof computeMonth> }) => {
  const updateNumber = (key: "baseSalary" | "bhxh" | "standardDaysPerMonth" | "standardHoursPerDay" | "parkingPerSession") => (event: ChangeEvent<HTMLInputElement>) => setConfig({ ...config, [key]: numberValue(event) });
  const reset = () => setConfig(defaultConfig);
  const rows = [["Lương cơ bản", formatVnd(summary.baseSalary), "Lương cơ bản − (ngày nghỉ không lương × đơn giá ngày) khi bật prorate"], ["OT", formatVnd(summary.otPay), "Giờ OT × đơn giá giờ × hệ số"], ["Gửi xe", formatVnd(summary.parking), "Buổi văn phòng × phí gửi xe"], ["Phụ cấp khác", formatVnd(summary.otherAllowances), "Tổng các khoản phụ cấp cấu hình"], ["Tổng thu nhập", formatVnd(summary.grossIncome), "Cộng các khoản trước khấu trừ"], ["BHXH", "- " + formatVnd(summary.bhxh), "Khoản cố định trong cấu hình"], ["Thuế TNCN", "- " + formatVnd(summary.pit), "Thu nhập chịu thuế × biểu thuế lũy tiến"], ["Thực lĩnh", formatVnd(summary.netSalary), "Tổng thu nhập − BHXH − thuế"]];
  const field = (label: string, value: number, onChange: (event: ChangeEvent<HTMLInputElement>) => void) => <label className="text-sm text-white/60">{label}<input className={inputClass + " mt-2"} type="number" value={value} onChange={onChange} /></label>;
  return <div className="space-y-6"><div><p className="text-sm text-[#5f518e]">Công thức và cấu hình</p><h1 className="mt-1 font-impact text-4xl">Salary</h1></div><div className={cardClass}><h2 className="font-impact text-2xl">Chi tiết lương</h2><div className="mt-4 divide-y divide-white/10">{rows.map(([label, value, formula]) => <div key={label} className="grid gap-1 py-3 sm:grid-cols-[1fr_auto_1.3fr] sm:items-center"><span>{label}</span><strong className="text-lg">{value}</strong><span className="text-xs text-white/40 sm:text-right">{formula}</span></div>)}</div></div><div className={cardClass}><div className="flex items-center justify-between"><h2 className="font-impact text-2xl">Cấu hình</h2><button type="button" onClick={reset} className="text-xs text-[#b8acd9] hover:text-white">Khôi phục mặc định</button></div><p className="mt-2 text-xs text-amber-200/80">OT và thuế chỉ là dự tính. Cần đối chiếu quy định công ty và phiếu lương thực tế.</p><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{([["baseSalary", "Lương cơ bản"], ["bhxh", "BHXH cố định"], ["standardDaysPerMonth", "Ngày chuẩn/tháng"], ["standardHoursPerDay", "Giờ chuẩn/ngày"], ["parkingPerSession", "Gửi xe/buổi"]] as const).map(([key, label]) => <label key={key} className="text-sm text-white/60">{label}<input className={inputClass + " mt-2"} type="number" value={key === "standardDaysPerMonth" ? (config.standardDaysOverrides[month] ?? standardDaysFor(month, config)) : config[key] ?? ""} onChange={key === "standardDaysPerMonth" ? (event) => setConfig({ ...config, standardDaysOverrides: { ...config.standardDaysOverrides, [month]: numberValue(event) } }) : updateNumber(key)} /></label>)}</div><div className="mt-3"><label className="text-sm text-white/60">Số buổi gửi xe tháng đang xem (để trống để tự đếm)<input className={inputClass + " mt-2 max-w-xs"} type="number" min="0" value={config.parkingSessionsOverrides[month] ?? summary.parkingSessions} onChange={(event) => setConfig({ ...config, parkingSessionsOverrides: { ...config.parkingSessionsOverrides, [month]: numberValue(event) } })} /></label></div><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{field("OT ngày thường", config.otRates.weekday, (event) => setConfig({ ...config, otRates: { ...config.otRates, weekday: numberValue(event) } }))}{field("OT ngày nghỉ (chưa xác nhận)", config.otRates.dayOff, (event) => setConfig({ ...config, otRates: { ...config.otRates, dayOff: numberValue(event) } }))}{field("OT ngày lễ (chưa xác nhận)", config.otRates.holidayRate, (event) => setConfig({ ...config, otRates: { ...config.otRates, holidayRate: numberValue(event) } }))}{field("OT đêm ngày nghỉ (chưa xác nhận)", config.otRates.dayOffNightRate, (event) => setConfig({ ...config, otRates: { ...config.otRates, dayOffNightRate: numberValue(event) } }))}{field("Hệ số ban đêm", config.night.nightRate, (event) => setConfig({ ...config, night: { ...config.night, nightRate: numberValue(event) } }))}</div><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><label className="text-sm text-white/60">Bắt đầu ban đêm<input className={inputClass + " mt-2"} type="time" value={config.night.nightStart} onChange={(event) => setConfig({ ...config, night: { ...config.night, nightStart: event.target.value } })} /></label><label className="text-sm text-white/60">Kết thúc ban đêm<input className={inputClass + " mt-2"} type="time" value={config.night.nightEnd} onChange={(event) => setConfig({ ...config, night: { ...config.night, nightEnd: event.target.value } })} /></label><label className="flex items-center gap-2 self-end pb-3 text-sm text-white/70"><input type="checkbox" checked={config.night.enabled} onChange={(event) => setConfig({ ...config, night: { ...config.night, enabled: event.target.checked } })} /> Tính giờ ban đêm</label></div><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{field("Giảm trừ bản thân", config.tax.personalDeduction, (event) => setConfig({ ...config, tax: { ...config.tax, personalDeduction: numberValue(event) } }))}{field("Giảm trừ người phụ thuộc", config.tax.dependentDeduction, (event) => setConfig({ ...config, tax: { ...config.tax, dependentDeduction: numberValue(event) } }))}{field("Số người phụ thuộc", config.tax.dependents, (event) => setConfig({ ...config, tax: { ...config.tax, dependents: numberValue(event) } }))}</div><label className="mt-4 flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={config.prorateBaseSalary} onChange={(event) => setConfig({ ...config, prorateBaseSalary: event.target.checked })} /> Tính lương cơ bản theo công thực tế nếu thiếu công</label></div></div>;
};

const History = ({ month, summary, records, setRecords }: { month: string; summary: ReturnType<typeof computeMonth>; records: MonthRecord[]; setRecords: (value: MonthRecord[]) => void }) => {
  const [actual, setActual] = useState(""); const [message, setMessage] = useState("");
  const current = records.find((record) => record.month === month);
  const updateCurrent = (changes: Partial<MonthRecord>) => setRecords(records.map((record) => record.month === month ? { ...record, ...changes, updatedAt: new Date().toISOString() } : record));
  const closeMonth = () => { const record: MonthRecord = { month, actualSalary: actual ? Number(actual) : undefined, note: current?.note || createMonthSummary(month, summary), status: "pending", snapshot: summary, updatedAt: new Date().toISOString() }; setRecords([...records.filter((item) => item.month !== month), record]); setMessage("Đã lưu snapshot tháng."); };
  const download = () => { const blob = new Blob([exportStorage()], { type: "application/json" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "fujilary-backup.json"; anchor.click(); URL.revokeObjectURL(url); };
  const importFile = (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; void file.text().then((text) => setMessage(importStorage(text) ? "Đã nhập dữ liệu. Tải lại trang để áp dụng." : "File JSON không hợp lệ.")); };
  return <div className="space-y-6"><div><p className="text-sm text-[#5f518e]">Snapshot các tháng</p><h1 className="mt-1 font-impact text-4xl">History</h1></div><div className={cardClass}><div className="flex flex-wrap items-end gap-3"><label className="text-sm text-white/60">Lương thực tế trong phiếu lương<input className={inputClass + " mt-2"} type="number" value={actual} onChange={(event) => setActual(event.target.value)} placeholder="Ví dụ: 12000000" /></label><button type="button" onClick={closeMonth} className="rounded-xl bg-[#5f518e] px-4 py-2.5 text-sm hover:bg-[#6e5fa4]">Chốt tháng</button><button type="button" onClick={download} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm hover:bg-white/10">Export JSON</button><label className="cursor-pointer rounded-xl border border-white/10 px-4 py-2.5 text-sm hover:bg-white/10">Import JSON<input type="file" accept=".json,application/json" className="hidden" onChange={importFile} /></label></div>{message && <p className="mt-3 text-sm text-[#b8acd9]">{message}</p>}</div>{current && <div className={cardClass}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-impact text-2xl">Nhật ký {monthLabel(month)}</h2><button type="button" onClick={() => updateCurrent({ status: current.status === "verified" ? "pending" : "verified" })} className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">{current.status === "verified" ? "Đánh dấu chờ đối chiếu" : "Đánh dấu đã đối chiếu"}</button></div><textarea className={inputClass + " mt-4 min-h-24"} value={current.note} onChange={(event) => updateCurrent({ note: event.target.value })} aria-label="Ghi chú tháng" /></div>}<div className={cardClass + " overflow-x-auto"}><table className="w-full min-w-[680px] text-left text-sm"><thead className="text-white/40"><tr><th className="pb-3">Tháng</th><th>Lương dự kiến</th><th>Lương thực tế</th><th>OT</th><th>Remote</th><th>Trạng thái</th></tr></thead><tbody className="divide-y divide-white/10">{[...records].sort((a, b) => b.month.localeCompare(a.month)).map((record) => <tr key={record.month}><td className="py-3">{monthLabel(record.month)}</td><td>{record.snapshot ? formatVnd(record.snapshot.netSalary) : "—"}</td><td>{record.actualSalary ? formatVnd(record.actualSalary) : "—"}</td><td>{record.snapshot?.otHours.toFixed(1) ?? "—"} giờ</td><td>{record.snapshot?.remoteDays ?? "—"} ngày</td><td className="text-white/50">{record.status === "verified" ? "Đã đối chiếu" : "Chờ đối chiếu"}</td></tr>)}</tbody></table>{records.length === 0 && <p className="py-5 text-sm text-white/50">Chưa có snapshot. Hãy chốt tháng sau khi đối chiếu.</p>}</div></div>;
};

export default function TrackerShell({ section }: TrackerShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [month, setMonth] = useState(currentMonth()); const [config, setConfig] = useLocalStorage<PayrollConfig>("config", defaultConfig);
  const [attendance, setAttendance] = useLocalStorage<AttendanceDay[]>("attendance-" + month, defaultAttendance(month));
  const [shifts, setShifts] = useLocalStorage<OvertimeShift[]>("overtime-" + month, []);
  const [records, setRecords] = useLocalStorage<MonthRecord[]>("records", []);
  const summary = useMemo(() => computeMonth(config, month, attendance, shifts), [config, month, attendance, shifts]);
  const content = section === "dashboard" ? <Dashboard month={month} config={config} summary={summary} shifts={shifts} attendance={attendance} records={records} /> : section === "attendance" ? <Attendance attendance={attendance} setAttendance={setAttendance} /> : section === "overtime" ? <Overtime month={month} config={config} attendance={attendance} shifts={shifts} setShifts={setShifts} /> : section === "salary" ? <Salary month={month} config={config} setConfig={setConfig} summary={summary} /> : <History month={month} summary={summary} records={records} setRecords={setRecords} />;
  return <div className="min-h-[calc(100vh-77px)] bg-[#090909] pt-[77px] text-white"><div className={menuOpen ? "fixed inset-0 z-40 bg-black/80 md:hidden" : "hidden"} onClick={() => setMenuOpen(false)} /><div className={menuOpen ? "fixed inset-x-0 top-0 z-50 md:static" : "hidden md:block"}><Sidebar section={section} onClose={() => setMenuOpen(false)} /></div><div className="md:ml-60"><Topbar month={month} setMonth={setMonth} onMenu={() => setMenuOpen(true)} /><main className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 md:px-10">{content}</main></div></div>;
}
