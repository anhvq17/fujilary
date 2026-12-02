import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { getStored, listStoredMonths } from "../../../services/storage";
import { computeMonth } from "../../../utils/salary";
import { attendanceStats } from "../../../utils/attendance";
import type { AttendanceDay, OvertimeShift } from "../../../types/payroll";
import { useTracker } from "../useTracker";
import { PageTitle, StatCard } from "../ui";
import { cardClass } from "../styles";
import { formatHours } from "../../../utils/summary";

const money = (value = 0) => `${Math.round(value).toLocaleString("vi-VN")}`;
const monthText = (month: string) => `${Number(month.slice(5))}/${month.slice(0, 4)}`;
export default function Dashboard() {
  const { records, config, month, attendance, shifts, summary } = useTracker();
  const [range, setRange] = useState<6 | 12 | 0>(6);
  const all = useMemo(() => {
    const validRecords = records.filter((record) => record.source === "manual" || (record.officialDays ?? 0) > 0 || (record.leaveDays ?? 0) > 0 || (record.remoteDays ?? 0) > 0 || (record.otHours ?? 0) > 0 || (record.parkingSessions ?? 0) > 0);
    const result = validRecords.map((record) => ({ month: record.month, value: record.net ?? record.actualSalary ?? record.snapshot?.netSalary ?? 0, ot: record.otHours ?? record.snapshot?.otHours ?? 0, parking: record.parkingSessions ?? record.snapshot?.parkingSessions ?? 0, source: record.source === "manual" ? "Nhập tay" : "Đã chốt", estimated: false }));
    listStoredMonths().filter((storedMonth) => !validRecords.some((record) => record.month === storedMonth)).forEach((storedMonth) => {
      const storedAttendance = getStored<AttendanceDay[]>(`attendance-${storedMonth}`, []);
      const storedShifts = getStored<OvertimeShift[]>(`overtime-${storedMonth}`, []);
      const hasRealAttendance = storedAttendance.some((day) => ["office", "remote", "leave", "unpaid", "holiday"].includes(day.dayType));
      if (!hasRealAttendance && storedShifts.length === 0) return;
      const storedSummary = computeMonth(config, storedMonth, storedAttendance, storedShifts);
      result.push({ month: storedMonth, value: storedSummary.netSalary, ot: storedSummary.otHours, parking: storedSummary.parkingSessions, source: "Đang làm", estimated: true });
    });
    const stats = attendanceStats(attendance);
    const hasAttendance = stats.workedDays + stats.leaveDays + stats.unpaidDays + stats.holidayDays > 0;
    const hasData = hasAttendance || shifts.length > 0;
    if (hasData && !validRecords.some((record) => record.month === month)) result.push({ month, value: computeMonth(config, month, attendance, shifts).netSalary, ot: summary.otHours, parking: summary.parkingSessions, source: "Đang làm", estimated: true });
    return result.sort((a, b) => a.month.localeCompare(b.month));
  }, [records, config, month, attendance, shifts, summary]);
  const data = range === 0 ? all : all.slice(-range);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const average = data.length ? total / data.length : 0;
  const highest = [...data].sort((a, b) => b.value - a.value)[0];
  const max = Math.max(...data.map((item) => item.value), 1);
  return <div className="space-y-4"><PageTitle title="Tổng quan" />{data.length === 0 ? <section className={`${cardClass} text-center`}><p className="text-app-muted">Chưa có dữ liệu tháng nào.</p><div className="mt-3 flex justify-center gap-2"><Link className="rounded-lg bg-app-accent px-3 py-2 text-sm" to="/add-month">Nhập tháng cũ</Link><Link className="rounded-lg border border-app-border px-3 py-2 text-sm" to="/attendance">Chấm công</Link></div></section> : <><div className="grid gap-3 sm:grid-cols-4"><StatCard label="Tổng thực lĩnh" value={money(total)} note={`${data.length} tháng`} accent /><StatCard label="Trung bình / tháng" value={money(average)} note="Theo khoảng lọc" /><StatCard label="Tháng cao nhất" value={money(highest?.value)} note={highest ? monthText(highest.month) : "–"} /><StatCard label="Tổng giờ OT" value={`${formatHours(data.reduce((sum, item) => sum + item.ot, 0))} giờ`} note={`${data.reduce((sum, item) => sum + item.parking, 0)} buổi gửi xe`} /></div><section className={cardClass}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-semibold">Thu nhập theo tháng</h2><div className="flex gap-1">{[[6, "6 tháng"], [12, "12 tháng"], [0, "Tất cả"]].map(([value, label]) => <button type="button" key={value} className={`rounded-lg px-2 py-1 text-xs ${range === value ? "bg-app-accent" : "border border-app-border"}`} onClick={() => setRange(value as 0 | 6 | 12)}>{label}</button>)}</div></div><div className="mt-4 overflow-x-auto"><svg viewBox={`0 0 ${Math.max(720, data.length * 110)} 280`} className="h-64 min-w-full" role="img" aria-label="Biểu đồ thực lĩnh theo tháng"><line x1="20" y1="240" x2={Math.max(700, data.length * 110)} y2="240" stroke="var(--app-border)" />{data.map((item, index) => { const x = 45 + index * 110; const height = 210 * item.value / max; return <g key={item.month}><title>{monthText(item.month)} · {money(item.value)} · {item.source}</title><rect x={x} y={240 - height} width="56" height={height} rx="6" fill={item.estimated ? "transparent" : "var(--app-accent)"} stroke="var(--app-accent)" strokeDasharray={item.estimated ? "5 4" : undefined} /><text x={x + 28} y="260" textAnchor="middle" fontSize="13" fill="var(--app-muted)">{monthText(item.month)}</text><text x={x + 28} y={Math.max(18, 230 - height)} textAnchor="middle" fontSize="12" fill="var(--app-text)">{(item.value / 1_000_000).toFixed(1)}tr</text></g>; })}</svg></div></section><section className={cardClass}><h2 className="font-semibold">Các tháng</h2><div className="divide-y divide-app-border">{data.slice().reverse().map((item) => <Link key={item.month} to={item.estimated ? "/attendance" : `/archive/${item.month}`} className="grid grid-cols-3 gap-2 py-2 text-sm hover:text-app-accent"><span>{monthText(item.month)}</span><span>{money(item.value)}</span><span className="text-right text-app-muted">{item.source} · {formatHours(item.ot)}h OT</span></Link>)}</div></section></>}</div>;
}
