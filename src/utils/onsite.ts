import type { MonthMeta } from "../types/payroll";

export const defaultMonthMeta = (): MonthMeta => ({ extraDays: 0, onsite: { enabled: false, percent: 50 } });

export const buildOnsiteSchedule = (startMonth: string, count: number): string[] => {
  const [year, month] = startMonth.split("-").map(Number);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12 || count < 1) return [];
  return Array.from({ length: Math.floor(count) }, (_, index) => {
    const date = new Date(year, month - 1 + index, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  });
};

export const hasCustomMonthMeta = (meta: MonthMeta) => meta.extraDays !== 0 || meta.onsite.enabled;
