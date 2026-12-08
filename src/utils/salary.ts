import type { AttendanceDay, MonthMeta, OvertimeShift, PayrollConfig, SalarySummary } from "../types/payroll";
import { attendanceStats, standardDaysFor } from "./attendance";
import { calculateOvertimeList } from "./overtime";

export const calculateProgressiveTax = (taxableIncome: number, brackets: PayrollConfig["tax"]["brackets"]) => {
  if (taxableIncome <= 0) return 0;
  let remaining = taxableIncome;
  let previousLimit = 0;
  let tax = 0;
  for (const bracket of brackets) {
    const upperLimit = bracket.upTo ?? Number.POSITIVE_INFINITY;
    const taxableAtRate = Math.max(0, Math.min(remaining, upperLimit - previousLimit));
    tax += taxableAtRate * bracket.rate;
    remaining -= taxableAtRate;
    previousLimit = upperLimit;
    if (remaining <= 0) break;
  }
  return Math.round(tax);
};

export const computeMonth = (config: PayrollConfig, month: string, attendance: AttendanceDay[], shifts: OvertimeShift[], meta: Partial<MonthMeta> = {}): SalarySummary => {
  const stats = attendanceStats(attendance);
  const standardDays = standardDaysFor(month, config);
  const overtime = calculateOvertimeList(shifts, config, attendance, standardDays);
  const extraDays = meta.extraDays ?? 0;
  const onsite = meta.onsite ?? { enabled: false, percent: 50 };
  // Chỉ trừ ngày được đánh dấu rõ là nghỉ không lương; ngày unentered không phải ngày vắng.
  const paidDays = standardDays - stats.unpaidDays + extraDays;
  const attendanceRatio = standardDays > 0 ? Math.max(0, paidDays / standardDays) : 1;
  const baseSalary = Math.round(config.prorateBaseSalary ? config.baseSalary * attendanceRatio : config.baseSalary);
  const otPay = Math.round(overtime.reduce((sum, item) => sum + item.amount, 0));
  const parkingSessions = config.parkingSessionsOverrides[month] ?? stats.parkingSessions;
  const parking = Math.round(parkingSessions * config.parkingPerSession);
  const otherAllowances = config.otherAllowances.reduce((sum, item) => sum + item.amount, 0);
  const onsiteBonus = onsite.enabled ? Math.round(config.baseSalary * onsite.percent / 100) : 0;
  const taxableBeforeDeductions = baseSalary
    + otPay * (1 - config.tax.otExemptPercent / 100)
    + onsiteBonus * config.tax.onsiteTaxablePercent / 100
    + otherAllowances;
  const taxableIncome = Math.max(0, Math.round(taxableBeforeDeductions - config.bhxh - config.tax.personalDeduction - config.tax.dependents * config.tax.dependentDeduction));
  const pit = calculateProgressiveTax(taxableIncome, config.tax.brackets);
  const grossIncome = Math.round(baseSalary + otPay + onsiteBonus + parking + otherAllowances);
  return {
    baseSalary, otPay, parking, otherAllowances, onsiteBonus, grossIncome, bhxh: config.bhxh, taxableIncome, pit,
    netSalary: Math.round(grossIncome - config.bhxh - pit), otHours: overtime.reduce((sum, item) => sum + item.hours, 0),
    remoteDays: stats.remoteDays, parkingSessions, workedDays: stats.workedDays, unpaidDays: stats.unpaidDays,
    standardDays, paidDays, extraDays, onsiteEnabled: onsite.enabled, onsitePercent: onsite.percent,
  };
};
