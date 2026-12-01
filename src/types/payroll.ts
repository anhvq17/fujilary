export type DayType = "office" | "remote" | "leave" | "holiday" | "off";
export type NightMode = "additive" | "multiplicative" | "flat-rate";

export interface WorkSchedule {
  morningStart: string;
  morningEnd: string;
  afternoonStart: string;
  afternoonEnd: string;
}
export interface OvertimeRates { weekday: number; dayOff: number; holiday: number; }
export interface NightConfig {
  enabled: boolean;
  nightStart: string;
  nightEnd: string;
  nightExtraPercent: number;
  nightMode: NightMode;
}
export interface OtherAllowance { name: string; amount: number; }
export interface TaxBracket { upTo: number | null; rate: number; }
export interface TaxConfig {
  personalDeduction: number;
  dependentDeduction: number;
  dependents: number;
  brackets: TaxBracket[];
}
export interface PayrollConfig {
  baseSalary: number;
  bhxh: number;
  workSchedule: WorkSchedule;
  standardDaysPerMonth: number;
  standardHoursPerDay: number;
  parkingPerSession: number;
  otRates: OvertimeRates;
  night: NightConfig;
  otherAllowances: OtherAllowance[];
  tax: TaxConfig;
  prorateBaseSalary: boolean;
}
export interface AttendanceDay {
  date: string;
  dayType: DayType;
  note: string;
  parkingSessions?: number;
}
export interface OvertimeShift { id: string; date: string; start: string; end: string; }
export interface OvertimeSegment { date: string; hours: number; isNight: boolean; rate: number; amount: number; }
export interface OvertimeCalculation {
  shift: OvertimeShift;
  dayType: "weekday" | "dayOff" | "holiday";
  segments: OvertimeSegment[];
  hours: number;
  amount: number;
}
export interface SalarySummary {
  baseSalary: number; otPay: number; parking: number; otherAllowances: number;
  grossIncome: number; bhxh: number; taxableIncome: number; pit: number; netSalary: number;
  otHours: number; remoteDays: number; parkingSessions: number; workedDays: number;
}
export interface MonthRecord {
  month: string;
  actualSalary?: number;
  note: string;
  status: "pending" | "verified";
  snapshot?: SalarySummary;
  updatedAt: string;
}
export interface MonthNote { id: string; month: string; text: string; createdAt: string; }
