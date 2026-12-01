import { Link } from "react-router-dom";
import { calculateOvertimeList } from "../../../utils/overtime";
import { attendanceStats, standardDaysFor } from "../../../utils/attendance";
import { formatVnd, monthLabel } from "../../../utils/summary";
import { shiftMonth } from "../../../utils/date";
import type { MonthRecord } from "../../../types/payroll";
import { useTracker } from "../useTracker";
import { PageTitle, StatCard } from "../ui";
import { cardClass } from "../styles";

function IncomeChart({ points }: { points: Array<{ month: string; value: number }> }) {
  if (points.length < 2) return <div className="mt-5 flex min-h-48 items-center justify-center rounded-2xl border border-dashed border-white/10 text-center text-sm text-white/50">Chốt thêm ít nhất một tháng để xem biểu đồ thu nhập.</div>;
  const values = points.map((point) => point.value);
  const min = Math.min(...values); const max = Math.max(...values); const range = Math.max(max - min, 1);
  const coordinates = points.map((point, index) => `${(index / (points.length - 1)) * 680 + 10},${190 - ((point.value - min) / range) * 150}`);
  return <svg viewBox="0 0 700 220" role="img" aria-label="Biểu đồ thu nhập theo tháng" className="mt-5 h-56 w-full"><path d="M10 190 H690" stroke="#ffffff20" /><path d="M10 115 H690" stroke="#ffffff12" /><polyline points={coordinates.join(" ")} stroke="#5f518e" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />{coordinates.map((coordinate, index) => { const [cx, cy] = coordinate.split(","); return <circle key={points[index].month} cx={cx} cy={cy} r="5" fill="#5f518e" />; })}<text x="10" y="215" fill="#ffffff80" fontSize="11">{points[0].month}</text><text x="650" y="215" fill="#ffffff80" fontSize="11">{points[points.length - 1].month}</text></svg>;
}

function IncomeDonut({ summary }: { summary: ReturnType<typeof import("../../../utils/salary").computeMonth> }) {
  const values = [summary.baseSalary, summary.otPay, summary.parking, summary.otherAllowances];
  const total = values.reduce((sum, value) => sum + value, 0); const circumference = 2 * Math.PI * 43;
  const colors = ["#5f518e", "#b8acd9", "#ffffff80", "#ffffff35"];
  let offset = 0;
  return <div className="mt-5 flex flex-wrap items-center gap-6"><svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90" role="img" aria-label="Biểu đồ cơ cấu thu nhập"><circle cx="60" cy="60" r="43" fill="none" stroke="#ffffff12" strokeWidth="16" />{values.map((value, index) => { const length = total > 0 ? value / total * circumference : 0; const circle = <circle key={index} cx="60" cy="60" r="43" fill="none" stroke={colors[index]} strokeWidth="16" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} />; offset += length; return circle; })}</svg><div className="space-y-2 text-sm">{["Lương cơ bản", "OT", "Gửi xe", "Phụ cấp"].map((label, index) => <p key={label}><i className="mr-2 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: colors[index] }} />{label}: {formatVnd(values[index])} <span className="text-white/40">({total > 0 ? Math.round(values[index] / total * 100) : 0}%)</span></p>)}</div></div>;
}

export default function Dashboard() {
  const { month, config, summary, shifts, attendance, records, setAttendance } = useTracker();
  const stats = attendanceStats(attendance);
  const previous = records.find((record) => record.month === shiftMonth(month, -1))?.snapshot;
  const calculations = calculateOvertimeList(shifts, config, attendance, standardDaysFor(month, config));
  const progress = `${stats.workedDays + stats.leaveDays + stats.holidayDays}/${standardDaysFor(month, config)} ngày`;
  const compare = (current: number, old: number | undefined) => old === undefined ? "Chưa có snapshot tháng trước" : `${current >= old ? "▲" : "▼"} ${formatVnd(Math.abs(current - old))} so với tháng trước`;
  const quickAttendance = (dayType: "office" | "remote" | "off") => {
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    setAttendance(attendance.map((day) => day.date === date ? { ...day, dayType, parkingSessions: dayType === "office" ? 1 : 0 } : day));
  };
  const currentRecord: MonthRecord | undefined = records.find((record) => record.month === month);
  const chartPoints = [...records.filter((record) => record.snapshot), ...(currentRecord ? [] : [{ month, snapshot: summary } as MonthRecord])].sort((a, b) => a.month.localeCompare(b.month)).map((record) => ({ month: record.month, value: record.snapshot?.netSalary ?? 0 }));
  return <div className="space-y-6">
    <PageTitle eyebrow="Tổng quan tháng" title={monthLabel(month)} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Lương dự kiến" value={formatVnd(summary.grossIncome)} note={compare(summary.grossIncome, previous?.grossIncome)} />
      <StatCard label="Thực lĩnh sau khấu trừ" value={formatVnd(summary.netSalary)} note={compare(summary.netSalary, previous?.netSalary)} accent />
      <StatCard label="Tổng giờ OT" value={`${summary.otHours.toFixed(1)} giờ`} note={compare(summary.otHours, previous?.otHours)} />
      <StatCard label="Gửi xe + phụ cấp" value={formatVnd(summary.parking + summary.otherAllowances)} note={`${summary.parkingSessions} buổi gửi xe`} />
    </div>
    <div className="grid gap-6 xl:grid-cols-2"><div className={cardClass}><div className="flex items-center justify-between"><h2 className="font-impact text-2xl">Tiến độ nhập tháng</h2><span className="text-sm text-white/50">{progress}</span></div><div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#5f518e]" style={{ width: `${Math.min(100, ((stats.workedDays + stats.leaveDays + stats.holidayDays) / Math.max(standardDaysFor(month, config), 1)) * 100)}%` }} /></div><p className="mt-3 text-sm text-white/50">{calculations.length} ca OT · {stats.remoteDays} ngày remote · {currentRecord ? "Đã có snapshot" : "Chưa chốt tháng"}</p></div><div className={cardClass}><h2 className="font-impact text-2xl">Hôm nay</h2><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => quickAttendance("office")} className="rounded-xl bg-[#5f518e] px-3 py-2 text-sm hover:bg-[#6e5fa4]">Văn phòng</button><button type="button" onClick={() => quickAttendance("remote")} className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">Remote</button><button type="button" onClick={() => quickAttendance("off")} className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">Nghỉ</button><Link to="/overtime" className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">Thêm ca OT</Link></div></div></div>
    <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]"><div className={cardClass}><h2 className="font-impact text-2xl">Thu nhập theo tháng</h2><IncomeChart points={chartPoints} /></div><div className={cardClass}><h2 className="font-impact text-2xl">Cơ cấu thu nhập</h2><IncomeDonut summary={summary} /></div></div>
    <div className={cardClass}><h2 className="font-impact text-2xl">Ca OT gần đây</h2>{calculations.length === 0 ? <p className="mt-4 text-sm text-white/50">Chưa có ca OT trong tháng này.</p> : <div className="mt-4 divide-y divide-white/10">{calculations.slice(-5).reverse().map((item) => <div key={item.shift.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm"><span>{item.shift.date} · {item.shift.start}–{item.shift.end}</span><span className="text-white/50">{item.hours.toFixed(1)} giờ · {formatVnd(item.amount)}</span></div>)}</div>}</div>
  </div>;
}

