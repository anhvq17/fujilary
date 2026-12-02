import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMemo, useState } from "react";
import { calculateOvertimeList } from "../../../utils/overtime";
import { attendanceStats, defaultAttendance, standardDaysFor } from "../../../utils/attendance";
import { computeMonth } from "../../../utils/salary";
import { formatVnd, monthLabel } from "../../../utils/summary";
import { shiftMonth } from "../../../utils/date";
import { getStored, listStoredMonths } from "../../../services/storage";
import type { AttendanceDay, MonthRecord, OvertimeShift, SalarySummary } from "../../../types/payroll";
import { useTracker } from "../useTracker";
import { PageTitle, StatCard } from "../ui";
import { cardClass } from "../styles";

type Source = "actual" | "closed" | "estimated";
type MonthData = { month: string; value: number; expected?: number; source: Source; summary?: SalarySummary };

const sourceLabels: Record<Source, string> = { actual: "Thực tế", closed: "Đã chốt", estimated: "Ước tính" };
const compactMoney = (value: number) => value >= 1_000_000 ? `${(value / 1_000_000).toFixed(1).replace(".0", "")}tr` : `${Math.round(value / 1_000)}k`;

function monthData(config: Parameters<typeof computeMonth>[0], records: MonthRecord[]) {
  const months = [...new Set([...listStoredMonths(), ...records.map((record) => record.month)])].sort();
  return months.map<MonthData>((month) => {
    const record = records.find((item) => item.month === month);
    if (record?.actualSalary !== undefined) return { month, value: record.actualSalary, expected: record.snapshot?.netSalary, source: "actual", summary: record.snapshot };
    if (record?.snapshot) return { month, value: record.snapshot.netSalary, source: "closed", summary: record.snapshot };
    const attendance = getStored<AttendanceDay[]>(`attendance-${month}`, defaultAttendance(month));
    const shifts = getStored<OvertimeShift[]>(`overtime-${month}`, []);
    return { month, value: computeMonth(config, month, attendance, shifts).netSalary, source: "estimated", summary: computeMonth(config, month, attendance, shifts) };
  });
}

function IncomeDonut({ summary }: { summary: SalarySummary }) {
  const values = [summary.baseSalary, summary.otPay, summary.parking, summary.otherAllowances];
  const labels = ["Lương cơ bản", "OT", "Gửi xe", "Phụ cấp"];
  const colors = ["#5f518e", "#b8acd9", "#ffffff80", "#ffffff35"];
  const total = values.reduce((sum, value) => sum + value, 0);
  const circumference = 2 * Math.PI * 43;
  let offset = 0;
  return <div className="mt-5 flex flex-wrap items-center gap-4"><svg viewBox="0 0 120 120" className="h-24 w-24 -rotate-90" role="img" aria-label="Biểu đồ cơ cấu thu nhập"><circle cx="60" cy="60" r="43" fill="none" stroke="#ffffff12" strokeWidth="16" />{values.map((value, index) => { const length = total > 0 ? value / total * circumference : 0; const circle = <circle key={labels[index]} cx="60" cy="60" r="43" fill="none" stroke={colors[index]} strokeWidth="16" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} />; offset += length; return circle; })}</svg><div className="space-y-2 text-sm">{labels.map((label, index) => <p key={label}><i className="mr-2 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: colors[index] }} />{label}: {formatVnd(values[index])} <span className="text-white/40">({total > 0 ? Math.round(values[index] / total * 100) : 0}%)</span></p>)}</div></div>;
}

function ThisMonth() {
  const { month, config, summary, shifts, attendance, records, setAttendance } = useTracker();
  const monthDisplay = `${month.slice(5)}/${month.slice(0, 4)}`;
  const stats = attendanceStats(attendance);
  const previous = records.find((record) => record.month === shiftMonth(month, -1))?.snapshot;
  const calculations = calculateOvertimeList(shifts, config, attendance, standardDaysFor(month, config));
  const compare = (current: number, old: number | undefined) => old === undefined ? "Chưa có snapshot tháng trước" : `${current >= old ? "▲" : "▼"} ${formatVnd(Math.abs(current - old))} so với tháng trước`;
  const quickAttendance = (dayType: "office" | "remote" | "off") => { const now = new Date(); const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`; setAttendance(attendance.map((day) => day.date === date ? { ...day, dayType, parkingSessions: dayType === "office" ? 1 : 0 } : day)); };
  const progress = `${stats.workedDays + stats.leaveDays + stats.holidayDays}/${standardDaysFor(month, config)} ngày`;
  return <div className="space-y-4"><PageTitle title={`Tổng quan · ${monthDisplay}`} /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Lương dự kiến" value={formatVnd(summary.grossIncome)} note={compare(summary.grossIncome, previous?.grossIncome)} /><StatCard label="Thực lĩnh sau khấu trừ" value={formatVnd(summary.netSalary)} note={compare(summary.netSalary, previous?.netSalary)} accent /><StatCard label="Tổng giờ OT" value={`${summary.otHours.toFixed(1)} giờ`} note={compare(summary.otHours, previous?.otHours)} /><StatCard label="Gửi xe + phụ cấp" value={formatVnd(summary.parking + summary.otherAllowances)} note={`${summary.parkingSessions} buổi gửi xe`} /></div><div className="grid gap-4 xl:grid-cols-2"><div className={cardClass}><div className="flex items-center justify-between"><h2 className="text-base font-semibold">Tiến độ nhập tháng</h2><span className="text-sm text-white/50">{progress}</span></div><div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#5f518e]" style={{ width: `${Math.min(100, ((stats.workedDays + stats.leaveDays + stats.holidayDays) / Math.max(standardDaysFor(month, config), 1)) * 100)}%` }} /></div><p className="mt-3 text-sm text-white/50">{calculations.length} ca OT · {stats.remoteDays} ngày remote</p></div><div className={cardClass}><h2 className="text-base font-semibold">Hôm nay</h2><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => quickAttendance("office")} className="rounded-xl bg-[#5f518e] px-3 py-2 text-sm hover:bg-[#6e5fa4]">Văn phòng</button><button type="button" onClick={() => quickAttendance("remote")} className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">Remote</button><button type="button" onClick={() => quickAttendance("off")} className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">Nghỉ</button><Link to="/overtime" className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">Thêm ca OT</Link></div></div></div><div className={cardClass}><h2 className="text-base font-semibold">Cơ cấu thu nhập</h2><IncomeDonut summary={summary} /></div><div className={cardClass}><h2 className="text-base font-semibold">Ca OT gần đây</h2>{calculations.length === 0 ? <p className="mt-4 text-sm text-white/50">Chưa có ca OT trong tháng này.</p> : <div className="mt-4 divide-y divide-white/10">{calculations.slice(-5).reverse().map((item) => <div key={item.shift.id} className="flex flex-wrap justify-between gap-3 py-3 text-sm"><span>{item.shift.date} · {item.shift.start}–{item.shift.end}</span><span className="text-white/50">{item.hours.toFixed(1)} giờ · {formatVnd(item.amount)}</span></div>)}</div>}</div></div>;
}

function AllMonths() {
  const { config, records, setMonth } = useTracker();
  const navigate = useNavigate();
  const [range, setRange] = useState<"6" | "12" | "all">("6");
  const [metric, setMetric] = useState<"net" | "gross">("net");
  const allData = useMemo(() => monthData(config, records), [config, records]);
  const data = range === "all" ? allData : allData.slice(-Number(range));
  const values = data.map((item) => item.value);
  const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  const highest = data.reduce<MonthData | undefined>((best, item) => !best || item.value > best.value ? item : best, undefined);
  const totalOt = data.reduce((sum, item) => sum + (item.summary?.otHours ?? 0), 0);
  const totalParking = data.reduce((sum, item) => sum + (item.summary?.parkingSessions ?? 0), 0);
  const difference = data.reduce((sum, item) => sum + (item.expected === undefined ? 0 : item.value - item.expected), 0);
  const openMonth = (item: MonthData) => { setMonth(item.month); navigate("/?tab=this"); };
  const valueFor = (item: MonthData) => metric === "gross" && item.summary ? item.summary.grossIncome : item.value;
  const chartMax = Math.max(...data.map(valueFor), 1);
  return <div className="space-y-4"><PageTitle title="Tất cả các tháng" /><div className="flex flex-wrap gap-2"><div className="flex rounded-xl border border-white/10 bg-white/5 p-1">{(["6", "12", "all"] as const).map((item) => <button type="button" key={item} onClick={() => setRange(item)} className={`rounded-lg px-3 py-2 text-sm ${range === item ? "bg-[#5f518e] text-white" : "text-white/60 hover:text-white"}`}>{item === "all" ? "Tất cả" : `${item} tháng`}</button>)}</div><div className="flex rounded-xl border border-white/10 bg-white/5 p-1"><button type="button" onClick={() => setMetric("net")} className={`rounded-lg px-3 py-2 text-sm ${metric === "net" ? "bg-[#5f518e] text-white" : "text-white/60 hover:text-white"}`}>Thực lĩnh</button><button type="button" onClick={() => setMetric("gross")} className={`rounded-lg px-3 py-2 text-sm ${metric === "gross" ? "bg-[#5f518e] text-white" : "text-white/60 hover:text-white"}`}>Tổng thu nhập</button></div></div>{data.length === 0 ? <div className={`${cardClass} py-16 text-center text-sm text-white/60`}>Chưa có tháng nào có dữ liệu.<div className="mt-3 flex justify-center gap-2"><Link to="/history" className="rounded-lg bg-[#5f518e] px-3 py-2 text-sm text-white">Thêm tháng cũ</Link><Link to="/attendance" className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white/75 hover:bg-white/10">Chấm công</Link></div></div> : <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><StatCard label="Tổng thực lĩnh" value={formatVnd(values.reduce((sum, value) => sum + value, 0))} note={`${data.length} tháng có dữ liệu`} /><StatCard label="Trung bình/tháng" value={formatVnd(average)} note="Theo bộ lọc hiện tại" /><StatCard label="Tháng cao nhất" value={highest ? formatVnd(highest.value) : "—"} note={highest ? monthLabel(highest.month) : "—"} /><StatCard label="Tổng giờ OT" value={`${totalOt.toFixed(1)} giờ`} note="Theo snapshot hoặc ước tính" /><StatCard label="Tổng buổi gửi xe" value={String(totalParking)} note="Theo dữ liệu từng tháng" /><StatCard label="Chênh lệch dự kiến" value={formatVnd(difference)} note="Chỉ tháng có đủ thực tế và dự kiến" /></div><div className={`${cardClass} overflow-x-auto`}><div className="min-w-[620px]"><div className="mb-4 flex flex-wrap justify-between gap-3"><h2 className="text-base font-semibold">Thu nhập theo tháng</h2><div className="flex gap-4 text-xs text-white/50"><span><i className="mr-1 inline-block h-2 w-2 bg-[#5f518e]" />Đã chốt/thực tế</span><span><i className="mr-1 inline-block h-2 w-2 border border-dashed border-[#b8acd9]" />Ước tính</span></div></div><svg viewBox={`0 0 ${Math.max(700, data.length * 90)} 300`} role="img" aria-label="Biểu đồ cột thu nhập theo tháng" className="h-56 w-full"><path d={`M40 250 H${Math.max(680, data.length * 90 - 20)}`} stroke="#ffffff30" />{[0, 1, 2, 3].map((line) => <path key={line} d={`M40 ${250 - line * 60} H${Math.max(680, data.length * 90 - 20)}`} stroke="#ffffff12" />)}{data.map((item, index) => { const value = valueFor(item); const height = value / chartMax * 220; const x = 60 + index * 90; return <g key={item.month} onClick={() => openMonth(item)} className="cursor-pointer"><title>{`${monthLabel(item.month)} · ${formatVnd(value)} · ${sourceLabels[item.source]} · OT ${item.summary?.otHours.toFixed(1) ?? "0.0"} giờ · Gửi xe ${item.summary?.parkingSessions ?? 0} buổi`}</title><rect x={x} y={250 - height} width="42" height={height} fill={item.source === "estimated" ? "#5f518e55" : "#5f518e"} stroke={item.source === "estimated" ? "#b8acd9" : "none"} strokeDasharray={item.source === "estimated" ? "5 4" : undefined} rx="5" /><text x={x + 21} y={Math.max(18, 242 - height)} textAnchor="middle" fill="#ffffffcc" fontSize="11">{compactMoney(value)}</text><text x={x + 21} y="270" textAnchor="middle" fill="#ffffff99" fontSize="11">{Number(item.month.slice(5))}/{item.month.slice(0, 4)}</text></g>; })}<path d={`M40 ${250 - average / chartMax * 220} H${Math.max(680, data.length * 90 - 20)}`} stroke="#ffffff90" strokeDasharray="6 5" /></svg></div></div><div className={`${cardClass} overflow-x-auto`}><h2 className="text-base font-semibold">Các tháng</h2><table className="mt-4 w-full min-w-[620px] text-left text-sm"><thead className="text-white/50"><tr><th className="pb-3">Tháng</th><th>Giá trị</th><th>Nguồn</th><th>Giờ OT</th></tr></thead><tbody className="divide-y divide-white/10">{data.map((item) => <tr key={item.month} onClick={() => openMonth(item)} className="cursor-pointer hover:bg-white/5"><td className="py-3">{monthLabel(item.month)}</td><td>{formatVnd(valueFor(item))}</td><td>{sourceLabels[item.source]}{metric === "gross" && !item.summary ? " · dùng thực lĩnh" : ""}</td><td>{item.summary?.otHours.toFixed(1) ?? "—"} giờ</td></tr>)}</tbody></table></div></>}</div>;
}

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "this" ? "this" : "all";
  const selectTab = (next: "all" | "this") => setSearchParams(next === "all" ? {} : { tab: next });
  return <div className="space-y-4"><div className="flex gap-2 border-b border-white/10"><button type="button" onClick={() => selectTab("all")} className={`border-b-2 px-3 py-3 text-sm ${tab === "all" ? "border-[#5f518e] text-white" : "border-transparent text-white/50 hover:text-white"}`}>Tất cả các tháng</button><button type="button" onClick={() => selectTab("this")} className={`border-b-2 px-3 py-3 text-sm ${tab === "this" ? "border-[#5f518e] text-white" : "border-transparent text-white/50 hover:text-white"}`}>Tháng này</button></div>{tab === "all" ? <AllMonths /> : <ThisMonth />}</div>;
}
