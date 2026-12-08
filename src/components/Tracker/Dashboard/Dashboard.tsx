import { Link, useSearchParams } from "react-router-dom";
import { useMemo, useState } from "react";
import { computeMonth } from "../../../utils/salary";
import { attendanceStats } from "../../../utils/attendance";
import { formatHours } from "../../../utils/summary";
import { useTracker } from "../useTracker";
import { PageTitle, StatCard } from "../ui";
import { cardClass, inputClass, selectClass } from "../styles";
import { aggregateIncomeBreakdown, filterMonths, topMonths, type DashboardFilter, type DashboardMetric, type DashboardMonth } from "./dashboardData";

type SourceFilter = DashboardFilter["source"];
const money = (value = 0) => Math.round(value).toLocaleString("vi-VN");
const monthText = (month: string) => `${Number(month.slice(5))}/${month.slice(0, 4)}`;
const monthLongText = (month: string) => `Tháng ${Number(month.slice(5))}/${month.slice(0, 4)}`;
const chartColors = ["var(--app-accent)", "var(--app-success)", "var(--app-warning)", "var(--app-danger)"];

const readFilter = (params: URLSearchParams): DashboardFilter => {
  const range = params.get("range");
  const source = params.get("source");
  const metric = params.get("metric");
  return {
    range: range === "12" || range === "year" || range === "all" ? range : "6",
    year: params.get("year") ?? "",
    month: params.get("month") ?? "",
    from: params.get("from") ?? "",
    to: params.get("to") ?? "",
    source: source === "manual" || source === "tracked" ? source : "all",
    metric: metric === "gross" ? "gross" : "net",
  };
};

const recordToMonth = (record: ReturnType<typeof useTracker>["records"][number]): DashboardMonth => {
  const net = record.net ?? record.actualSalary ?? record.snapshot?.netSalary ?? 0;
  const basePay = record.baseByDays ?? record.snapshot?.baseSalary ?? 0;
  const otPay = record.otPay ?? record.snapshot?.otPay ?? 0;
  const parking = record.parking ?? record.snapshot?.parking ?? 0;
  const allowance = record.otherAllowances ?? record.snapshot?.otherAllowances ?? 0;
  const gross = record.gross && record.gross > 0 ? record.gross : net + (record.bhxh ?? record.snapshot?.bhxh ?? 0);
  return {
    month: record.month,
    source: record.source === "manual" ? "manual" : "tracked",
    net,
    gross,
    basePay,
    otPay,
    onsiteAllowance: record.onsiteAllowance ?? 0,
    responsibilityAllowance: record.responsibilityAllowance ?? 0,
    trainingSupport: record.trainingSupport ?? 0,
    parking,
    otherAllowances: allowance,
    bonus: record.bonus ?? 0,
    kpi: record.kpi ?? 0,
    otherPay: record.otherPay ?? 0,
    otHours: record.otHours ?? record.snapshot?.otHours ?? 0,
    parkingSessions: record.parkingSessions ?? record.snapshot?.parkingSessions ?? 0,
  };
};

export default function Dashboard() {
  const { records, config, month, attendance, shifts, monthMeta } = useTracker();
  const [params, setParams] = useSearchParams();
  const [hoveredSlice, setHoveredSlice] = useState<number | null>(null);
  const rawFilter = useMemo(() => readFilter(params), [params]);
  const months = useMemo(() => {
    const archived = records.map(recordToMonth);
    const stats = attendanceStats(attendance);
    const hasWorkingData = stats.workedDays + stats.leaveDays + stats.unpaidDays + stats.holidayDays > 0 || shifts.length > 0;
    if (hasWorkingData && !records.some((record) => record.month === month)) {
      const summary = computeMonth(config, month, attendance, shifts, monthMeta);
      archived.push({ month, source: "working", net: summary.netSalary, gross: summary.grossIncome, basePay: summary.baseSalary, otPay: summary.otPay, onsiteAllowance: 0, responsibilityAllowance: 0, trainingSupport: 0, parking: summary.parking, otherAllowances: summary.otherAllowances, bonus: summary.onsiteBonus, kpi: 0, otherPay: 0, otHours: summary.otHours, parkingSessions: summary.parkingSessions });
    }
    return archived.sort((a, b) => a.month.localeCompare(b.month));
  }, [attendance, config, month, monthMeta, records, shifts]);
  const years = useMemo(() => [...new Set(months.map((item) => item.month.slice(0, 4)))].sort(), [months]);
  const availableMonths = useMemo(() => [...new Set(months.map((item) => item.month))].sort(), [months]);
  const filter = useMemo<DashboardFilter>(() => rawFilter.month && availableMonths.includes(rawFilter.month)
    ? { ...rawFilter, range: "all", year: "", from: "", to: "" }
    : { ...rawFilter, month: "", year: years.includes(rawFilter.year) ? rawFilter.year : "", from: availableMonths.includes(rawFilter.from) ? rawFilter.from : "", to: availableMonths.includes(rawFilter.to) ? rawFilter.to : "" }, [rawFilter, availableMonths, years]);
  const data = useMemo(() => filterMonths(months, filter), [filter, months]);
  const metric: DashboardMetric = filter.metric;
  const total = data.reduce((sum, item) => sum + item[metric], 0);
  const average = data.length ? total / data.length : 0;
  const highest = topMonths(data, metric, 1)[0];
  const max = Math.max(...data.map((item) => item[metric]), 1);
  const breakdown = aggregateIncomeBreakdown(data);
  const breakdownTotal = breakdown.reduce((sum, item) => sum + item.value, 0);
  const circumference = 2 * Math.PI * 52;
  let offset = 0;

  const updateFilter = (changes: Partial<DashboardFilter>) => {
    const next = { ...filter, ...changes };
    const nextParams = new URLSearchParams();
    if (next.range !== "6") nextParams.set("range", next.range);
    if (next.year) nextParams.set("year", next.year);
    if (next.month) nextParams.set("month", next.month);
    if (next.from) nextParams.set("from", next.from);
    if (next.to) nextParams.set("to", next.to);
    if (next.source !== "all") nextParams.set("source", next.source);
    if (next.metric !== "net") nextParams.set("metric", next.metric);
    setParams(nextParams);
  };
  const clearFilter = () => setParams(new URLSearchParams());
  const setQuickRange = (range: DashboardFilter["range"]) => updateFilter({ range, month: "", year: range === "year" ? String(new Date().getFullYear()) : "", from: "", to: "" });
  const selectedMonth = (monthValue: string) => updateFilter({ month: monthValue, range: "all", year: "", from: "", to: "" });
  const selectedYear = (year: string) => updateFilter({ year, month: "", from: "", to: "", range: "year" });
  const summaryText = `Đang xem: ${data.length} tháng${data.length ? ` · ${monthText(data[0].month)}–${monthText(data[data.length - 1].month)}` : ""}${filter.source === "all" ? " · Tất cả nguồn" : filter.source === "manual" ? " · Nhập tay" : " · Chấm trong app"}`;

  return <div className="space-y-4">
    <PageTitle title="" />
    <section className={`${cardClass} space-y-3`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-app-muted">Khoảng:</span>
        {[['6', '6 tháng gần nhất'], ['12', '12 tháng gần nhất'], ['year', 'Năm nay'], ['all', 'Tất cả']].map(([value, label]) => <button key={value} type="button" className={`rounded-lg border px-2.5 py-1.5 text-xs ${filter.range === value ? "border-app-accent bg-app-accent text-app-text" : "border-app-border text-app-text"}`} onClick={() => setQuickRange(value as DashboardFilter["range"])}>{label}</button>)}
        {years.length > 1 && <div className="app-select-wrap relative w-auto"><select className={`${selectClass} w-auto py-1.5 text-xs`} value={filter.year} onChange={(event) => selectedYear(event.target.value)}><option value="">Tất cả năm</option>{years.map((year) => <option key={year} value={year}>{year}</option>)}</select></div>}
        <div className="app-select-wrap relative w-auto"><select className={`${selectClass} w-auto py-1.5 text-xs`} value={filter.month} onChange={(event) => event.target.value ? selectedMonth(event.target.value) : updateFilter({ month: "" })}><option value="">Chọn tháng</option>{availableMonths.map((item) => <option key={item} value={item}>{monthLongText(item)}</option>)}</select></div>
        <label className="flex items-center gap-1 text-xs text-app-muted">Từ<input className={`${inputClass} w-32 py-1.5 text-xs`} type="month" value={filter.from} onChange={(event) => updateFilter({ from: event.target.value, month: "", range: "all" })} /></label>
        <label className="flex items-center gap-1 text-xs text-app-muted">đến<input className={`${inputClass} w-32 py-1.5 text-xs`} type="month" value={filter.to} onChange={(event) => updateFilter({ to: event.target.value, month: "", range: "all" })} /></label>
        <div className="app-select-wrap relative w-auto"><select className={`${selectClass} w-auto py-1.5 text-xs`} value={filter.source} onChange={(event) => updateFilter({ source: event.target.value as SourceFilter })}><option value="all">Tất cả nguồn</option><option value="manual">Nhập tay</option><option value="tracked">Chấm trong app</option></select></div>
        <div className="ml-auto flex overflow-hidden rounded-lg border border-app-border text-xs"><button type="button" className={`px-2.5 py-1.5 ${metric === "net" ? "bg-app-accent text-app-text" : "text-app-muted"}`} onClick={() => updateFilter({ metric: "net" })}>Thực lĩnh</button><button type="button" className={`px-2.5 py-1.5 ${metric === "gross" ? "bg-app-accent text-app-text" : "text-app-muted"}`} onClick={() => updateFilter({ metric: "gross" })}>Tổng thu nhập</button></div>
        <button type="button" className="rounded-lg border border-app-border px-2.5 py-1.5 text-xs text-app-muted" onClick={clearFilter}>Xóa bộ lọc</button>
      </div>
      <p className="text-xs text-app-muted">{summaryText}</p>
    </section>
    {data.length === 0 ? <section className={`${cardClass} text-center`}><p className="text-app-muted">Không có tháng phù hợp bộ lọc.</p></section> : <>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6"><StatCard label="Tổng thực lĩnh" value={money(total)} note={metric === "net" ? "Theo bộ lọc" : "Đang xem tổng thu nhập"} accent /><StatCard label="Số tháng" value={String(data.length)} note="Có dữ liệu" /><StatCard label="Trung bình / tháng" value={money(average)} note="Theo bộ lọc" /><StatCard label="Tháng cao nhất" value={highest ? monthText(highest.month) : "–"} note={highest ? money(highest[metric]) : "–"} /><StatCard label="Tổng giờ OT" value={`${formatHours(data.reduce((sum, item) => sum + item.otHours, 0))} giờ`} note="Các tháng đã chọn" /><StatCard label="Tổng buổi gửi xe" value={String(data.reduce((sum, item) => sum + item.parkingSessions, 0))} note="Theo dữ liệu lưu" /></div>
      <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <section className={`${cardClass} min-w-0`}><h2 className="font-semibold">Thu nhập theo tháng</h2><div className="mt-3 overflow-x-auto"><svg viewBox={`0 0 ${Math.max(720, data.length * 110)} 280`} className="h-64 min-w-full" role="img" aria-label="Biểu đồ thu nhập theo tháng"> <line x1="20" y1="240" x2={Math.max(700, data.length * 110)} y2="240" stroke="var(--app-border)" />{data.map((item, index) => { const x = 45 + index * 110; const height = 210 * item[metric] / max; const selected = filter.month === item.month; const muted = filter.month && !selected; return <g key={`${item.month}-${item.source}`} className="cursor-pointer" opacity={muted ? 0.3 : 1} onClick={() => selected ? updateFilter({ month: "", range: "all" }) : selectedMonth(item.month)}><title>{monthLongText(item.month)} · {money(item[metric])} · {item.source === "manual" ? "Nhập tay" : item.source === "working" ? "Đang làm" : "Chấm trong app"}</title><rect x={x} y={240 - height} width="56" height={height} rx="6" fill={item.source === "working" ? "transparent" : "var(--app-accent)"} stroke="var(--app-accent)" strokeWidth={selected ? 3 : 1} strokeDasharray={item.source === "working" ? "5 4" : undefined} /><text x={x + 28} y="260" textAnchor="middle" fontSize="13" fill="var(--app-muted)">{monthText(item.month)}</text><text x={x + 28} y={Math.max(18, 230 - height)} textAnchor="middle" fontSize="12" fill="var(--app-text)">{(item[metric] / 1_000_000).toFixed(1)}tr</text></g>; })}</svg></div></section>
        <section className={`${cardClass} flex flex-col`}><h2 className="font-semibold">Cơ cấu thu nhập</h2><p className="mt-1 text-xs text-app-muted">Theo dữ liệu đang lọc</p>{breakdownTotal > 0 ? <><div className="relative mx-auto mt-3 h-44 w-44"><svg viewBox="0 0 140 140" className="h-full w-full" role="img" aria-label="Biểu đồ tròn cơ cấu thu nhập"><circle cx="70" cy="70" r="52" fill="none" stroke="var(--app-border)" strokeWidth="20" />{breakdown.map((item, index) => { const length = circumference * item.value / breakdownTotal; const circle = <circle key={item.label} cx="70" cy="70" r="52" fill="none" stroke={chartColors[index]} strokeWidth="20" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} transform="rotate(-90 70 70)" onMouseEnter={() => setHoveredSlice(index)} onMouseLeave={() => setHoveredSlice(null)} onTouchStart={() => setHoveredSlice(index)}><title>{item.label}: {money(item.value)} ({Math.round(item.value / breakdownTotal * 100)}%)</title></circle>; offset += length; return circle; })}</svg><span className="pointer-events-none absolute inset-0 flex items-center justify-center text-center text-xs font-semibold text-app-text">{money(breakdownTotal)}</span></div><div className="mt-3 space-y-1.5">{breakdown.map((item, index) => <div key={item.label} className={`flex items-center justify-between gap-2 text-xs ${hoveredSlice !== null && hoveredSlice !== index ? "opacity-50" : ""}`}><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: chartColors[index] }} />{item.label}</span><span className="text-app-muted">{money(item.value)} · {Math.round(item.value / breakdownTotal * 100)}%</span></div>)}</div></> : <p className="mt-4 text-xs text-app-muted">Chưa có đủ dữ liệu để tạo biểu đồ.</p>}</section>
      </div>
      <section className={cardClass}><div className="flex items-center justify-between"><h2 className="font-semibold">Top 5 tháng cao nhất</h2><span className="text-xs text-app-muted">Theo {metric === "net" ? "thực lĩnh" : "tổng thu nhập"}</span></div><div className="mt-3 space-y-2">{topMonths(data, metric, 5).map((item, index) => <Link key={`${item.month}-${item.source}`} to={item.source === "working" ? "/attendance" : `/archive/${item.month}`} className="block rounded-lg border border-app-border p-2 transition hover:border-app-accent"><div className="flex items-center gap-2 text-sm"><span className={`flex h-6 w-6 items-center justify-center rounded-full font-semibold ${index === 0 ? "bg-app-accent text-app-text" : "bg-app-bg text-app-muted"}`}>{index + 1}</span><span className="font-semibold">{monthLongText(item.month)}</span><span className="ml-auto font-impact text-base">{money(item[metric])}</span></div><div className="mt-1 flex items-center gap-2 text-xs text-app-muted"><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-app-bg"><span className="block h-full rounded-full bg-app-accent" style={{ width: `${Math.max(2, item[metric] / max * 100)}%` }} /></span><span>{formatHours(item.otHours)} giờ OT</span><span>·</span><span>{item.source === "manual" ? "Nhập tay" : item.source === "working" ? "Đang làm" : "Chấm trong app"}</span></div></Link>)}</div></section>
    </>}
  </div>;
}
