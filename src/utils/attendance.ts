import type { AttendanceDay } from "../types/payroll";

export const getMonthDays = (month: string): string[] => {
  const parts = month.split("-").map(Number);
  const count = new Date(parts[0], parts[1], 0).getDate();
  return Array.from({ length: count }, (_, index) => month + "-" + String(index + 1).padStart(2, "0"));
};

export const defaultAttendance = (month: string): AttendanceDay[] =>
  getMonthDays(month).map((date) => {
    const weekday = new Date(date + "T12:00:00").getDay();
    return { date, dayType: weekday === 0 || weekday === 6 ? "off" : "office", note: "" };
  });

export const attendanceStats = (attendance: AttendanceDay[]) => {
  const workedDays = attendance.filter((day) => day.dayType === "office" || day.dayType === "remote").length;
  const remoteDays = attendance.filter((day) => day.dayType === "remote").length;
  const parkingSessions = attendance.filter((day) => day.dayType === "office").reduce((sum, day) => sum + (day.parkingSessions ?? 1), 0);
  return {
    workedDays,
    remoteDays,
    parkingSessions,
    leaveDays: attendance.filter((day) => day.dayType === "leave").length,
    holidayDays: attendance.filter((day) => day.dayType === "holiday").length,
  };
};
