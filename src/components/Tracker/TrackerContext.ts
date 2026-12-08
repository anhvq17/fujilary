import { createContext } from "react";
import type { AttendanceDay, MonthMeta, MonthRecord, OvertimeShift, PayrollConfig } from "../../types/payroll";
import type { computeMonth } from "../../utils/salary";

export interface TrackerContextValue {
  month: string;
  setMonth: (month: string) => void;
  config: PayrollConfig;
  setConfig: (config: PayrollConfig) => void;
  attendance: AttendanceDay[];
  setAttendance: (attendance: AttendanceDay[]) => void;
  shifts: OvertimeShift[];
  setShifts: (shifts: OvertimeShift[]) => void;
  records: MonthRecord[];
  setRecords: (records: MonthRecord[]) => void;
  monthMeta: MonthMeta;
  setMonthMeta: (meta: MonthMeta) => void;
  summary: ReturnType<typeof computeMonth>;
}

export const trackerContext = createContext<TrackerContextValue | null>(null);
