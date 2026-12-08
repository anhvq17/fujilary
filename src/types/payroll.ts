export type DayType = "unentered" | "office" | "remote" | "leave" | "unpaid" | "holiday" | "off";
export interface WorkSchedule {
  morningStart: string;
  morningEnd: string;
  afternoonStart: string;
  afternoonEnd: string;
}
export interface OvertimeRates {
  weekday: number;
  nightRate: number;
  dayOff: number;
  dayOffNightRate: number;
  holidayRate: number;
}
export interface NightConfig {
  enabled: boolean;
  nightStart: string;
  nightEnd: string;
  nightRate: number;
}
export interface OtherAllowance { name: string; amount: number; }
export interface TaxBracket { upTo: number | null; rate: number; }
export interface TaxConfig {
  personalDeduction: number;
  dependentDeduction: number;
  dependents: number;
  otExemptPercent: number;
  onsiteTaxablePercent: number;
  brackets: TaxBracket[];
}
export interface MonthMeta {
  extraDays: number;
  onsite: { enabled: boolean; percent: number };
}
export interface PayrollConfig {
  baseSalary: number;
  bhxh: number;
  workSchedule: WorkSchedule;
  standardDaysPerMonth: number | null;
  standardDaysOverrides: Record<string, number>;
  standardHoursPerDay: number;
  parkingPerSession: number;
  parkingSessionsOverrides: Record<string, number>;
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
  workFraction?: 0.5 | 1;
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
  onsiteBonus: number; grossIncome: number; bhxh: number; taxableIncome: number; pit: number; netSalary: number;
  otHours: number; remoteDays: number; parkingSessions: number; workedDays: number;
  unpaidDays: number; standardDays: number; paidDays: number; extraDays: number; onsiteEnabled: boolean; onsitePercent: number;
}
export interface MonthRecord {
  month: string;
  source?: "manual" | "tracked";
  officialDays?: number;
  leaveDays?: number;
  otHours?: number;
  remoteDays?: number;
  parkingSessions?: number;
  baseByDays?: number;
  otPay?: number;
  bonus?: number;
  kpi?: number;
  otherPay?: number;
  onsiteAllowance?: number;
  responsibilityAllowance?: number;
  trainingSupport?: number;
  parking?: number;
  otherAllowances?: number;
  bhxh?: number;
  pit?: number;
  debt?: number;
  advance?: number;
  backPay?: number;
  gross?: number;
  net?: number;
  attendance?: AttendanceDay[];
  shifts?: OvertimeShift[];
  actualSalary?: number;
  note: string;
  status: "pending" | "verified";
  snapshot?: SalarySummary;
  meta?: MonthMeta;
  updatedAt: string;
}
export interface MonthNote { id: string; month: string; text: string; createdAt: string; }

export interface PayslipFields {
  baseByDays: number;
  otPay: number;
  bonus: number;
  kpi: number;
  otherPay: number;
  onsiteAllowance: number;
  responsibilityAllowance: number;
  trainingSupport: number;
  parking: number;
  otherAllowances: number;
  bhxh: number;
  pit: number;
  debt: number;
  advance: number;
  backPay: number;
}
