import type { AttendanceDay } from "../types/payroll";

export const countStandardDays = (month: string) => {
  const parts = month.split("-").map(Number);
  const count = new Date(parts[0], parts[1], 0).getDate();
  let weekdays = 0;
  for (let day = 1; day <= count; day += 1) {
    const weekday = new Date(parts[0], parts[1] - 1, day).getDay();
    if (weekday >= 1 && weekday <= 5) weekdays += 1;
  }
  return weekdays;
};
export const standardDaysFor = (month: string, config: { standardDaysPerMonth: number | null; standardDaysOverrides: Record<string, number> }) =>
  config.standardDaysOverrides[month] ?? config.standardDaysPerMonth ?? countStandardDays(month);

export const getMonthDays = (month: string): string[] => {
  const parts = month.split("-").map(Number);
  const count = new Date(parts[0], parts[1], 0).getDate();
  return Array.from({ length: count }, (_, index) => month + "-" + String(index + 1).padStart(2, "0"));
};

export const defaultAttendance = (month: string): AttendanceDay[] =>
  getMonthDays(month).map((date) => {
    const weekday = new Date(date + "T12:00:00").getDay();
    return { date, dayType: weekday === 0 || weekday === 6 ? "off" : "unentered", note: "" };
  });

export const attendanceStats = (attendance: AttendanceDay[]) => {
  const fraction = (day: AttendanceDay) => day.workFraction ?? 1;
  const workedDays = attendance.filter((day) => day.dayType === "office" || day.dayType === "remote").reduce((sum, day) => sum + fraction(day), 0);
  const remoteDays = attendance.filter((day) => day.dayType === "remote").reduce((sum, day) => sum + fraction(day), 0);
  const unpaidDays = attendance.filter((day) => day.dayType === "unpaid").reduce((sum, day) => sum + fraction(day), 0);
  const leaveDays = attendance.filter((day) => day.dayType === "leave").reduce((sum, day) => sum + fraction(day), 0);
  const holidayDays = attendance.filter((day) => day.dayType === "holiday").reduce((sum, day) => sum + fraction(day), 0);
  const parkingSessions = attendance.filter((day) => day.dayType === "office").reduce((sum, day) => sum + (day.parkingSessions ?? 1), 0);
  return {
    workedDays,
    remoteDays,
    parkingSessions,
    unpaidDays,
    leaveDays,
    holidayDays,
  };
};
