import type { AttendanceDay, OvertimeCalculation, OvertimeSegment, OvertimeShift, PayrollConfig } from "../types/payroll";

const toMinutes = (time: string) => {
  const parts = time.split(":").map(Number);
  return parts[0] * 60 + parts[1];
};
const dayTypeFor = (date: string, attendance: AttendanceDay[]) => {
  const marked = attendance.find((day) => day.date === date)?.dayType;
  if (marked === "holiday") return "holiday" as const;
  if (marked === "off") return "dayOff" as const;
  const weekday = new Date(date + "T12:00:00").getDay();
  return weekday === 0 || weekday === 6 ? "dayOff" as const : "weekday" as const;
};
const isNightMinute = (minute: number, config: PayrollConfig) => {
  if (!config.night.enabled) return false;
  const start = toMinutes(config.night.nightStart);
  const end = toMinutes(config.night.nightEnd);
  return start > end ? minute >= start || minute < end : minute >= start && minute < end;
};
const nightRate = (baseRate: number, config: PayrollConfig) => {
  if (config.night.nightMode === "multiplicative") return baseRate * (1 + config.night.nightExtraPercent);
  if (config.night.nightMode === "flat-rate") return config.night.nightExtraPercent;
  return baseRate + config.night.nightExtraPercent;
};

export const calculateOvertime = (shift: OvertimeShift, config: PayrollConfig, attendance: AttendanceDay[]): OvertimeCalculation => {
  const start = toMinutes(shift.start);
  let end = toMinutes(shift.end);
  if (end <= start) end += 1440;
  const dayType = dayTypeFor(shift.date, attendance);
  const hourlyRate = config.baseSalary / (config.standardDaysPerMonth * config.standardHoursPerDay);
  const segments: OvertimeSegment[] = [];
  let cursor = start;
  while (cursor < end) {
    const next = Math.min(cursor + 15, end);
    const minute = ((cursor % 1440) + 1440) % 1440;
    const dayOffset = Math.floor(cursor / 1440);
    const segmentDate = new Date(shift.date + "T12:00:00");
    segmentDate.setDate(segmentDate.getDate() + dayOffset);
    const date = segmentDate.getFullYear() + "-" + String(segmentDate.getMonth() + 1).padStart(2, "0") + "-" + String(segmentDate.getDate()).padStart(2, "0");
    const segmentDayType = dayTypeFor(date, attendance);
    const baseRate = segmentDayType === "holiday" ? config.otRates.holiday : segmentDayType === "dayOff" ? config.otRates.dayOff : config.otRates.weekday;
    const isNight = isNightMinute(minute, config);
    const rate = isNight ? nightRate(baseRate, config) : baseRate;
    const hours = (next - cursor) / 60;
    segments.push({ date, hours, isNight, rate, amount: hours * hourlyRate * rate });
    cursor = next;
  }
  return { shift, dayType, segments, hours: segments.reduce((sum, item) => sum + item.hours, 0), amount: segments.reduce((sum, item) => sum + item.amount, 0) };
};
export const calculateOvertimeList = (shifts: OvertimeShift[], config: PayrollConfig, attendance: AttendanceDay[]) =>
  shifts.map((shift) => calculateOvertime(shift, config, attendance));
export const hasOverlappingShift = (candidate: OvertimeShift, shifts: OvertimeShift[]) => {
  const start = toMinutes(candidate.start);
  let end = toMinutes(candidate.end);
  if (end <= start) end += 1440;
  return shifts.some((shift) => {
    if (shift.id === candidate.id || shift.date !== candidate.date) return false;
    const otherStart = toMinutes(shift.start);
    let otherEnd = toMinutes(shift.end);
    if (otherEnd <= otherStart) otherEnd += 1440;
    return start < otherEnd && otherStart < end;
  });
};
