import type { AttendanceDay, OvertimeShift, PayrollConfig, SalarySummary } from "../types/payroll";
import { attendanceStats, standardDaysFor } from "./attendance";
import { calculateOvertimeList } from "./overtime";

export const computeMonth = (config: PayrollConfig, month: string, attendance: AttendanceDay[], shifts: OvertimeShift[]): SalarySummary => {
  const stats = attendanceStats(attendance);
  const standardDays = standardDaysFor(month, config);
  const overtime = calculateOvertimeList(shifts, config, attendance, standardDays);
  // Chỉ trừ ngày được đánh dấu rõ là nghỉ không lương; ngày unentered không phải ngày vắng.
  const paidDays = standardDays - stats.unpaidDays;
  const attendanceRatio = standardDays > 0 ? Math.min(1, Math.max(0, paidDays / standardDays)) : 1;
  const baseSalary = config.prorateBaseSalary ? config.baseSalary * attendanceRatio : config.baseSalary;
  const otPay = Math.round(overtime.reduce((sum, item) => sum + item.amount, 0));
  const parkingSessions = config.parkingSessionsOverrides[month] ?? stats.parkingSessions;
  const parking = parkingSessions * config.parkingPerSession;
  const otherAllowances = config.otherAllowances.reduce((sum, item) => sum + item.amount, 0);
  const grossIncome = baseSalary + otPay + parking + otherAllowances;
  // Thuế TNCN chưa được áp dụng theo phạm vi hiện tại của ứng dụng.
  const taxableIncome = 0;
  const pit = 0;
  return {
    baseSalary, otPay, parking, otherAllowances, grossIncome, bhxh: config.bhxh, taxableIncome, pit,
    netSalary: grossIncome - config.bhxh - pit, otHours: overtime.reduce((sum, item) => sum + item.hours, 0),
    remoteDays: stats.remoteDays, parkingSessions, workedDays: stats.workedDays, unpaidDays: stats.unpaidDays,
  };
};
