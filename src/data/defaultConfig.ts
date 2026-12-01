import type { PayrollConfig } from "../types/payroll";

// TODO: đối chiếu quy định thuế TNCN hiện hành
export const defaultConfig: PayrollConfig = {
  baseSalary: 11_600_000,
  bhxh: 598_500,
  workSchedule: { morningStart: "08:30", morningEnd: "12:00", afternoonStart: "13:30", afternoonEnd: "17:30" },
  standardDaysPerMonth: 26,
  standardHoursPerDay: 8,
  parkingPerSession: 5_000,
  otRates: { weekday: 1.5, dayOff: 2, holiday: 3 },
  night: { enabled: true, nightStart: "22:00", nightEnd: "06:00", nightExtraPercent: 0.3, nightMode: "additive" },
  otherAllowances: [],
  tax: {
    personalDeduction: 11_000_000,
    dependentDeduction: 4_400_000,
    dependents: 0,
    brackets: [
      { upTo: 5_000_000, rate: 0.05 }, { upTo: 10_000_000, rate: 0.1 },
      { upTo: 18_000_000, rate: 0.15 }, { upTo: 32_000_000, rate: 0.2 },
      { upTo: 52_000_000, rate: 0.25 }, { upTo: 80_000_000, rate: 0.3 }, { upTo: null, rate: 0.35 },
    ],
  },
  prorateBaseSalary: true,
};
