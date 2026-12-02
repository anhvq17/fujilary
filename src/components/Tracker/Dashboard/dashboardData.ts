export type DashboardSource = "manual" | "tracked" | "working";
export type DashboardMetric = "net" | "gross";
export type DashboardRange = "6" | "12" | "year" | "all";

export interface DashboardMonth {
  month: string;
  source: DashboardSource;
  net: number;
  gross: number;
  basePay: number;
  otPay: number;
  onsiteAllowance: number;
  responsibilityAllowance: number;
  trainingSupport: number;
  parking: number;
  otherAllowances: number;
  bonus: number;
  kpi: number;
  otherPay: number;
  otHours: number;
  parkingSessions: number;
}

export interface DashboardFilter {
  range: DashboardRange;
  year: string;
  month: string;
  from: string;
  to: string;
  source: "all" | "manual" | "tracked";
  metric: DashboardMetric;
}

export interface IncomeBreakdown {
  label: string;
  value: number;
}

const isTrackedSource = (source: DashboardSource) => source === "tracked" || source === "working";

export const filterMonths = (months: DashboardMonth[], filter: DashboardFilter) => {
  let result = months.slice().sort((a, b) => a.month.localeCompare(b.month));
  if (filter.source !== "all") result = result.filter((item) => filter.source === "tracked" ? isTrackedSource(item.source) : item.source === filter.source);
  if (filter.month) return result.filter((item) => item.month === filter.month);
  if (filter.year) result = result.filter((item) => item.month.startsWith(`${filter.year}-`));
  if (filter.from) result = result.filter((item) => item.month >= filter.from);
  if (filter.to) result = result.filter((item) => item.month <= filter.to);
  if (filter.range === "6") return result.slice(-6);
  if (filter.range === "12") return result.slice(-12);
  if (filter.range === "year") {
    const year = filter.year || result[result.length - 1]?.month.slice(0, 4);
    return year ? result.filter((item) => item.month.startsWith(`${year}-`)) : result;
  }
  return result;
};

export const aggregateIncomeBreakdown = (months: DashboardMonth[]): IncomeBreakdown[] => {
  const basePay = months.reduce((sum, item) => sum + item.basePay, 0);
  const otPay = months.reduce((sum, item) => sum + item.otPay, 0);
  const allowance = months.reduce((sum, item) => sum + item.onsiteAllowance + item.responsibilityAllowance + item.trainingSupport + item.parking + item.otherAllowances, 0);
  const declaredOther = months.reduce((sum, item) => sum + item.bonus + item.kpi + item.otherPay, 0);
  const gross = months.reduce((sum, item) => sum + item.gross, 0);
  const unclassified = Math.max(0, gross - basePay - otPay - allowance - declaredOther);
  return [
    { label: "Lương theo ngày công", value: basePay },
    { label: "Lương thêm giờ (OT)", value: otPay },
    { label: "Gửi xe + phụ cấp", value: allowance },
    { label: "Thưởng / KPI / Khác", value: declaredOther + unclassified },
  ].filter((item) => item.value > 0);
};

export const topMonths = (months: DashboardMonth[], metric: DashboardMetric, count: number) => months
  .slice()
  .sort((a, b) => (b[metric] - a[metric]) || b.month.localeCompare(a.month))
  .slice(0, count);
