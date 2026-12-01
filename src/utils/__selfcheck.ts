import { defaultConfig } from "../data/defaultConfig";
import type { AttendanceDay, OvertimeShift } from "../types/payroll";
import { calculateOvertime } from "./overtime";

const day = (date: string, dayType: AttendanceDay["dayType"]): AttendanceDay => ({ date, dayType, note: "" });
const shift = (date: string, start: string, end: string): OvertimeShift => ({ id: date + start, date, start, end });

// Quick manual checks: weekday, Saturday, after 22:00, midnight crossing, and a second shift on one day.
export const selfCheckOvertime = () => {
  const weekday = calculateOvertime(shift("2026-11-02", "18:00", "20:00"), defaultConfig, [day("2026-11-02", "office")]);
  const weekend = calculateOvertime(shift("2026-11-07", "09:00", "12:00"), defaultConfig, [day("2026-11-07", "off")]);
  const night = calculateOvertime(shift("2026-11-02", "22:00", "23:00"), defaultConfig, [day("2026-11-02", "office")]);
  const midnight = calculateOvertime(shift("2026-11-02", "22:00", "02:00"), defaultConfig, [day("2026-11-02", "office")]);
  const secondShift = calculateOvertime(shift("2026-11-02", "14:00", "15:00"), defaultConfig, [day("2026-11-02", "office")]);
  return [weekday.hours === 2, weekend.dayType === "dayOff", night.segments.every((item) => item.isNight), midnight.hours === 4, secondShift.hours === 1].every(Boolean);
};
