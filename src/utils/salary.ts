import type { AttendanceDay, OvertimeShift, PayrollConfig, SalarySummary } from "../types/payroll";
import { attendanceStats } from "./attendance";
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

export const computeMonth = (config: PayrollConfig, attendance: AttendanceDay[], shifts: OvertimeShift[]): SalarySummary => {
  const stats = attendanceStats(attendance);
  const overtime = calculateOvertimeList(shifts, config, attendance);
  const baseSalary = config.prorateBaseSalary ? config.baseSalary * Math.min(1, stats.workedDays / config.standardDaysPerMonth) : config.baseSalary;
  const otPay = overtime.reduce((sum, item) => sum + item.amount, 0);
  const parking = stats.parkingSessions * config.parkingPerSession;
  const otherAllowances = config.otherAllowances.reduce((sum, item) => sum + item.amount, 0);
  const grossIncome = baseSalary + otPay + parking + otherAllowances;
  const taxableIncome = Math.max(0, grossIncome - config.bhxh - config.tax.personalDeduction - config.tax.dependents * config.tax.dependentDeduction);
  const pit = calculatePit(taxableIncome, config);
  return {
    baseSalary, otPay, parking, otherAllowances, grossIncome, bhxh: config.bhxh, taxableIncome, pit,
    netSalary: grossIncome - config.bhxh - pit, otHours: overtime.reduce((sum, item) => sum + item.hours, 0),
    remoteDays: stats.remoteDays, parkingSessions: stats.parkingSessions, workedDays: stats.workedDays,
  };
};
