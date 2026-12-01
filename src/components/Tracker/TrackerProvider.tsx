import { useMemo, useState, type ReactNode } from "react";
import { defaultConfig } from "../../data/defaultConfig";
import { useLocalStorage } from "../../services/storage";
import type { AttendanceDay, MonthRecord, OvertimeShift, PayrollConfig } from "../../types/payroll";
import { defaultAttendance } from "../../utils/attendance";
import { currentMonth } from "../../utils/date";
import { computeMonth } from "../../utils/salary";
import { trackerContext } from "./TrackerContext";

export function TrackerProvider({ children }: { children: ReactNode }) {
  const [month, setMonth] = useState(currentMonth);
  const [config, setConfig] = useLocalStorage<PayrollConfig>("config", defaultConfig);
  const [attendance, setAttendance] = useLocalStorage<AttendanceDay[]>(`attendance-${month}`, defaultAttendance(month));
  const [shifts, setShifts] = useLocalStorage<OvertimeShift[]>(`overtime-${month}`, []);
  const [records, setRecords] = useLocalStorage<MonthRecord[]>("records", []);
  const summary = useMemo(() => computeMonth(config, month, attendance, shifts), [config, month, attendance, shifts]);

  const value = useMemo(() => ({
    month, setMonth, config, setConfig, attendance, setAttendance, shifts, setShifts,
    records, setRecords, summary,
  }), [month, config, attendance, shifts, records, summary, setConfig, setAttendance, setShifts, setRecords]);

  return <trackerContext.Provider value={value}>{children}</trackerContext.Provider>;
}

