import { defaultConfig } from "../data/defaultConfig";
import type { AttendanceDay, OvertimeShift, PayrollConfig } from "../types/payroll";
import { countStandardDays } from "./attendance";
import { calculateOvertime } from "./overtime";
import { computeMonth } from "./salary";
import { listStoredMonths, storageKey } from "../services/storage";
import { migrateRecord } from "../services/storage";
import { computePayslipTotals } from "./payslip";
import { aggregateIncomeBreakdown, filterMonths, topMonths, type DashboardMonth } from "../components/Tracker/Dashboard/dashboardData";

const day = (date: string, dayType: AttendanceDay["dayType"]): AttendanceDay => ({ date, dayType, note: "" });
const shift = (date: string, start: string, end: string, id = date + start): OvertimeShift => ({ id, date, start, end });
const fixtureConfig = (standardDays: number): PayrollConfig => ({
  ...defaultConfig,
  baseSalary: 11_600_000,
  bhxh: 598_500,
  standardDaysPerMonth: standardDays,
  standardDaysOverrides: {},
  parkingSessionsOverrides: {},
  otherAllowances: [],
  tax: { ...defaultConfig.tax, personalDeduction: 15_500_000, dependentDeduction: 6_200_000, dependents: 0 },
});
const assertMoney = (label: string, actual: number, expected: number) => {
  const ok = Math.round(actual) === expected;
  console.log((ok ? "OK " : "FAIL ") + label + ": actual=" + Math.round(actual) + ", expected=" + expected);
  if (!ok) throw new Error(label + " failed");
};
const assertValue = (label: string, actual: number | string, expected: number | string) => {
  const ok = actual === expected;
  console.log((ok ? "OK " : "FAIL ") + label + ": actual=" + actual + ", expected=" + expected);
  if (!ok) throw new Error(label + " failed");
};

export const runSelfCheck = () => {
  const config = fixtureConfig(21);
  const monday = [day("2026-08-03", "office")];
  const weekday = calculateOvertime(shift("2026-08-03", "17:30", "18:30"), config, monday, 21);
  const night = calculateOvertime(shift("2026-08-03", "22:00", "00:00"), config, monday, 21);
  const saturday = calculateOvertime(shift("2026-08-08", "09:00", "12:00"), config, [day("2026-08-08", "off")], 21);
  const split = calculateOvertime(shift("2026-08-03", "20:00", "23:00"), config, monday, 21);
  assertValue("ca 17:30–18:30 weekday hours", weekday.hours, 1);
  assertValue("ca 17:30–18:30 weekday rate", weekday.segments[0].rate, 1.5);
  assertValue("ca 22:00–00:00 night hours", night.hours, 2);
  assertValue("ca 22:00–00:00 night rate", night.segments[0].rate, 2);
  assertValue("ca thứ Bảy dayOff hours", saturday.hours, 3);
  assertValue("ca thứ Bảy dayOff rate", saturday.segments[0].rate, 2);
  assertValue("ca 20:00–23:00 weekday hours", split.segments.filter((item) => !item.isNight).reduce((sum, item) => sum + item.hours, 0), 2);
  assertValue("ca 20:00–23:00 night hours", split.segments.filter((item) => item.isNight).reduce((sum, item) => sum + item.hours, 0), 1);
  assertValue("T8/2026 standardDays", countStandardDays("2026-08"), 21);
  assertValue("T9/2026 standardDays", countStandardDays("2026-09"), 22);
  assertValue("T10/2026 standardDays", countStandardDays("2026-10"), 22);
  assertValue("T11/2026 standardDays", countStandardDays("2026-11"), 21);
  assertValue("storage key đổi tháng không lẫn dữ liệu", String(storageKey("attendance-2026-08") === storageKey("attendance-2026-09")), "false");

  const storedValues = new Map<string, string>();
  const fakeStorage: Storage = {
    get length() { return storedValues.size; },
    clear: () => storedValues.clear(),
    getItem: (key) => storedValues.get(key) ?? null,
    key: (index) => [...storedValues.keys()][index] ?? null,
    removeItem: (key) => { storedValues.delete(key); },
    setItem: (key, value) => { storedValues.set(key, value); },
  };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: fakeStorage });
  fakeStorage.setItem(storageKey("attendance-2026-07"), JSON.stringify([day("2026-07-04", "off"), day("2026-07-05", "unentered")]));
  fakeStorage.setItem(storageKey("overtime-2026-08"), JSON.stringify([shift("2026-08-03", "17:30", "18:30")]));
  fakeStorage.setItem(storageKey("attendance-2026-09"), JSON.stringify([day("2026-09-01", "office")]));
  const storedMonths = listStoredMonths();
  assertValue("tháng trống không xuất hiện", String(storedMonths.includes("2026-07")), "false");
  assertValue("tháng chỉ có OT xuất hiện", String(storedMonths.includes("2026-08")), "true");
  assertValue("tháng có chấm công xuất hiện", String(storedMonths.includes("2026-09")), "true");

  const migrated = migrateRecord({ month: "2026-08", actualSalary: 12_437_929, note: "Phiếu lương" });
  assertValue("migration bản ghi cũ giữ thực lĩnh", migrated?.net ?? 0, 12_437_929);
  const payslipCases = [
    { label: "T8/2026 phiếu lương", otPay: 1_346_429, parking: 90_000, net: 12_437_929 },
    { label: "T9/2026 phiếu lương", otPay: 1_581_818, parking: 80_000, net: 12_663_318 },
    { label: "T10/2026 phiếu lương", otPay: 362_500, parking: 70_000, net: 11_434_000 },
  ];
  for (const item of payslipCases) {
    const totals = computePayslipTotals({ baseByDays: 11_600_000, otPay: item.otPay, bonus: 0, kpi: 0, otherPay: 0, onsiteAllowance: 0, responsibilityAllowance: 0, trainingSupport: 0, parking: item.parking, otherAllowances: 0, bhxh: 598_500, pit: 0, debt: 0, advance: 0, backPay: 0 });
    assertMoney(item.label + " gross", totals.gross, item.net + 598_500);
    assertMoney(item.label + " net", totals.net, item.net);
  }

  const cases = [
    { month: "2026-08", standardDays: 21, official: 18, leave: 3, shifts: [shift("2026-08-03", "17:30", "18:30"), shift("2026-08-04", "22:00", "04:00"), shift("2026-08-08", "09:00", "12:00")], parking: 18, ot: 1_346_429, gross: 13_036_429, net: 12_437_929 },
    { month: "2026-09", standardDays: 22, official: 21.5, leave: 0.5, shifts: [shift("2026-09-01", "22:00", "00:00"), shift("2026-09-05", "09:00", "19:00")], parking: 16, ot: 1_581_818, gross: 13_261_818, net: 12_663_318 },
    { month: "2026-10", standardDays: 22, official: 21.5, leave: 0.5, shifts: [shift("2026-10-01", "17:30", "18:30"), shift("2026-10-03", "09:00", "11:00")], parking: 14, ot: 362_500, gross: 12_032_500, net: 11_434_000 },
  ];
  for (const item of cases) {
    const attendance: AttendanceDay[] = [];
    for (let index = 1; index <= item.standardDays; index += 1) {
      const date = item.month + "-" + String(index).padStart(2, "0");
      attendance.push(day(date, index <= item.official ? "office" : index === item.official + 1 ? "leave" : "unentered"));
    }
    const summary = computeMonth({ ...fixtureConfig(item.standardDays), parkingSessionsOverrides: { [item.month]: item.parking } }, item.month, attendance, item.shifts);
    assertMoney(item.month + " lương theo công", summary.baseSalary, 11_600_000);
    assertMoney(item.month + " OT", summary.otPay, item.ot);
    assertMoney(item.month + " gửi xe", summary.parking, item.parking * 5_000);
    assertMoney(item.month + " tổng thu nhập", summary.grossIncome, item.gross);
    assertMoney(item.month + " thuế", summary.pit, 0);
    assertMoney(item.month + " thực lĩnh", summary.netSalary, item.net);
  }
  const dashboardMonths: DashboardMonth[] = [1, 2, 3, 4, 5, 6].map((index) => ({
    month: `2026-${String(index).padStart(2, "0")}`,
    source: index % 2 === 0 ? "manual" : "tracked",
    net: index * 100,
    gross: index * 120,
    basePay: index * 80,
    otPay: index * 20,
    onsiteAllowance: 0,
    responsibilityAllowance: 0,
    trainingSupport: 0,
    parking: index * 5,
    otherAllowances: 0,
    bonus: 0,
    kpi: 0,
    otherPay: 0,
    otHours: index,
    parkingSessions: index,
  }));
  dashboardMonths.push({ ...dashboardMonths[5], month: "2025-12", net: 700, gross: 720, source: "working" });
  const filterBase = { range: "all" as const, year: "", month: "", from: "", to: "", source: "all" as const, metric: "net" as const };
  assertValue("dashboard lọc 6 tháng", filterMonths(dashboardMonths, { ...filterBase, range: "6" }).length, 6);
  assertValue("dashboard lọc theo năm", filterMonths(dashboardMonths, { ...filterBase, year: "2026", range: "year" }).length, 6);
  assertValue("dashboard lọc theo nguồn", filterMonths(dashboardMonths, { ...filterBase, source: "manual" }).length, 3);
  assertValue("dashboard lọc theo tháng", filterMonths(dashboardMonths, { ...filterBase, month: "2026-03" }).length, 1);
  assertValue("dashboard lọc từ đến", filterMonths(dashboardMonths, { ...filterBase, from: "2026-02", to: "2026-04" }).length, 3);
  const breakdown = aggregateIncomeBreakdown(dashboardMonths);
  assertMoney("dashboard breakdown cộng đúng tổng", breakdown.reduce((sum, item) => sum + item.value, 0), dashboardMonths.reduce((sum, item) => sum + item.gross, 0));
  const top = topMonths(dashboardMonths, "net", 5);
  assertValue("dashboard top 5 đủ số lượng", top.length, 5);
  assertValue("dashboard top 5 giảm dần", String(top[0].net >= top[1].net && top[1].net >= top[2].net), "true");
  assertValue("dashboard top ít hơn 5 không thêm tháng rỗng", topMonths(dashboardMonths.slice(0, 2), "net", 5).length, 2);
  console.log("OK payroll selfcheck complete");
};

runSelfCheck();
