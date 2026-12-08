import { useMemo, useState, type ReactNode } from "react";
import { defaultConfig } from "../../data/defaultConfig";
import { useLocalStorage } from "../../services/storage";
import type { AttendanceDay, MonthMeta, MonthRecord, OvertimeShift, PayrollConfig } from "../../types/payroll";
import { defaultAttendance } from "../../utils/attendance";
import { currentMonth } from "../../utils/date";
import { computeMonth } from "../../utils/salary";
import { trackerContext } from "./TrackerContext";
import { defaultMonthMeta } from "../../utils/onsite";

export function TrackerProvider({ children }: { children: ReactNode }) {
  const [month, setMonth] = useState(currentMonth);
  const [config, setConfig] = useLocalStorage<PayrollConfig>("config", defaultConfig);
  const [attendance, setAttendance] = useLocalStorage<AttendanceDay[]>(`attendance-${month}`, defaultAttendance(month));
  const [shifts, setShifts] = useLocalStorage<OvertimeShift[]>(`overtime-${month}`, []);
  const [records, setRecords] = useLocalStorage<MonthRecord[]>("records", []);
  const [monthMeta, setMonthMeta] = useLocalStorage<MonthMeta>(`month-meta-${month}`, defaultMonthMeta());
  const summary = useMemo(() => computeMonth(config, month, attendance, shifts, monthMeta), [config, month, attendance, shifts, monthMeta]);

  const value = useMemo(() => ({
    month, setMonth, config, setConfig, attendance, setAttendance, shifts, setShifts,
    records, setRecords, monthMeta, setMonthMeta, summary,
  }), [month, config, attendance, shifts, records, monthMeta, summary, setConfig, setAttendance, setShifts, setRecords, setMonthMeta]);

  return <trackerContext.Provider value={value}>{children}</trackerContext.Provider>;
}
