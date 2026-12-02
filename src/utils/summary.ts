import type { SalarySummary } from "../types/payroll";

export const formatVnd = (value: number) => new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 0,
}).format(Math.round(value));
export const formatHours = (value: number) => Number.isInteger(value) ? String(value) : String(Number(value.toFixed(1)));
export const monthLabel = (month: string) => {
  const parts = month.split("-");
  return "Tháng " + Number(parts[1]) + "/" + parts[0];
};
export const createMonthSummary = (month: string, summary: SalarySummary) =>
  monthLabel(month) + ": OT " + formatHours(summary.otHours) + " giờ, gửi xe " + summary.parkingSessions +
  " buổi, thực lĩnh dự kiến " + formatVnd(summary.netSalary) + ". Chờ đối chiếu phiếu lương.";
