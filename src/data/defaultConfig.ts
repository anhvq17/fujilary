import type { PayrollConfig } from "../types/payroll";

// TODO: đối chiếu quy định thuế TNCN hiện hành
export const defaultConfig: PayrollConfig = {
  // Người dùng nhập mức lương và BHXH của mình trong Cài đặt; không công khai dữ liệu cá nhân mặc định.
  baseSalary: 11_600_000,
  bhxh: 598_500,
  workSchedule: { morningStart: "08:30", morningEnd: "12:00", afternoonStart: "13:30", afternoonEnd: "17:30" },
  standardDaysPerMonth: null,
  standardDaysOverrides: {},
  standardHoursPerDay: 8,
  parkingPerSession: 5_000,
  otRates: { weekday: 1.5, nightRate: 2, dayOff: 2, dayOffNightRate: 2, holidayRate: 3 },
  night: { enabled: true, nightStart: "22:00", nightEnd: "06:00", nightRate: 2 },
  otherAllowances: [],
  tax: {
    personalDeduction: 15_500_000,
    dependentDeduction: 6_200_000,
    dependents: 0,
    brackets: [
      { upTo: 5_000_000, rate: 0.05 }, { upTo: 10_000_000, rate: 0.1 },
      { upTo: 18_000_000, rate: 0.15 }, { upTo: 32_000_000, rate: 0.2 },
      { upTo: 52_000_000, rate: 0.25 }, { upTo: 80_000_000, rate: 0.3 }, { upTo: null, rate: 0.35 },
    ],
  },
  prorateBaseSalary: true,
  parkingSessionsOverrides: {},
};
