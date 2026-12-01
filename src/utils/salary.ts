import type { AttendanceDay, OvertimeShift, PayrollConfig, SalarySummary } from "../types/payroll";
import { attendanceStats, standardDaysFor } from "./attendance";
import { calculateOvertimeList } from "./overtime";

const calculatePit = (income: number, config: PayrollConfig) => {
  if (income <= 0) return 0;
  let remaining = income;
  let previous = 0;
  return config.tax.brackets.reduce((tax, bracket) => {
    if (remaining <= 0) return tax;
    const limit = bracket.upTo === null ? remaining : Math.min(remaining, bracket.upTo - previous);
    if (bracket.upTo !== null) previous = bracket.upTo;
    remaining -= limit;
    return tax + Math.max(0, limit) * bracket.rate;
  }, 0);
};

export const computeMonth = (config: PayrollConfig, month: string, attendance: AttendanceDay[], shifts: OvertimeShift[]): SalarySummary => {
  const stats = attendanceStats(attendance);
  const standardDays = standardDaysFor(month, config);
  const overtime = calculateOvertimeList(shifts, config, attendance, standardDays);
  // Chỉ trừ ngày được đánh dấu rõ là nghỉ không lương; ngày unentered không phải ngày vắng.
  const paidDays = standardDays - stats.unpaidDays;
  const attendanceRatio = Math.min(1, Math.max(0, paidDays / standardDays));
  const baseSalary = config.prorateBaseSalary ? config.baseSalary * attendanceRatio : config.baseSalary;
  const otPay = Math.round(overtime.reduce((sum, item) => sum + item.amount, 0));
  const parkingSessions = config.parkingSessionsOverrides[month] ?? stats.parkingSessions;
  const parking = parkingSessions * config.parkingPerSession;
  const otherAllowances = config.otherAllowances.reduce((sum, item) => sum + item.amount, 0);
  const grossIncome = baseSalary + otPay + parking + otherAllowances;
  const taxableIncome = Math.max(0, grossIncome - config.bhxh - config.tax.personalDeduction - config.tax.dependents * config.tax.dependentDeduction);
  const pit = calculatePit(taxableIncome, config);
  return {
    baseSalary, otPay, parking, otherAllowances, grossIncome, bhxh: config.bhxh, taxableIncome, pit,
    netSalary: grossIncome - config.bhxh - pit, otHours: overtime.reduce((sum, item) => sum + item.hours, 0),
    remoteDays: stats.remoteDays, parkingSessions, workedDays: stats.workedDays, unpaidDays: stats.unpaidDays,
  };
};
