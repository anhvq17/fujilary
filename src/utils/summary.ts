import type { SalarySummary } from "../types/payroll";

export const formatVnd = (value: number) => new Intl.NumberFormat("vi-VN", {
  style: "currency", currency: "VND", maximumFractionDigits: 0,
}).format(Math.round(value));
export const monthLabel = (month: string) => {
  const parts = month.split("-");
  return "Tháng " + Number(parts[1]) + "/" + parts[0];
};
export const createMonthSummary = (month: string, summary: SalarySummary) =>
  monthLabel(month) + ": OT " + summary.otHours.toFixed(1) + " giờ, gửi xe " + summary.parkingSessions +
  " buổi, thực lĩnh dự kiến " + formatVnd(summary.netSalary) + ". Chờ đối chiếu phiếu lương.";
