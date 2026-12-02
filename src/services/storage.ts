import { useEffect, useRef, useState } from "react";
import { defaultConfig } from "../data/defaultConfig";
import type { PayrollConfig } from "../types/payroll";

const prefix = "fujilary:v2:";
const legacyPrefix = "fujilary:v1:";
export const storageKey = (key: string) => prefix + key;

export const listStoredMonths = () => {
  try {
    const months = new Set<string>();
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index) ?? "";
      const match = key.match(new RegExp(`^${prefix}(attendance|overtime)-(\\d{4}-\\d{2})$`));
      if (!match) continue;
      const stored = JSON.parse(localStorage.getItem(key) ?? "null") as unknown;
      if (match[1] === "overtime" && Array.isArray(stored) && stored.length > 0) months.add(match[2]);
      if (match[1] === "attendance" && Array.isArray(stored) && stored.some((item) => {
        if (!item || typeof item !== "object") return false;
        const dayType = (item as { dayType?: unknown }).dayType;
        return dayType === "office" || dayType === "remote" || dayType === "leave" || dayType === "unpaid" || dayType === "holiday";
      })) months.add(match[2]);
    }
    return [...months].sort();
  } catch {
    return [];
  }
};

const migrateConfig = (raw: unknown): PayrollConfig => {
  const source = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const oldRates = (source.otRates && typeof source.otRates === "object" ? source.otRates : {}) as Record<string, unknown>;
  const oldNight = (source.night && typeof source.night === "object" ? source.night : {}) as Record<string, unknown>;
  const oldTax = (source.tax && typeof source.tax === "object" ? source.tax : {}) as Record<string, unknown>;
  const oldStandardDays = typeof source.standardDaysPerMonth === "number" ? source.standardDaysPerMonth : null;
  const oldBaseSalary = typeof source.baseSalary === "number" ? source.baseSalary : defaultConfig.baseSalary;
  const oldBhxh = typeof source.bhxh === "number" ? source.bhxh : defaultConfig.bhxh;
  const oldPersonalDeduction = typeof oldTax.personalDeduction === "number" ? oldTax.personalDeduction : defaultConfig.tax.personalDeduction;
  const oldDependentDeduction = typeof oldTax.dependentDeduction === "number" ? oldTax.dependentDeduction : defaultConfig.tax.dependentDeduction;
  return {
    ...defaultConfig,
    ...source,
    baseSalary: oldBaseSalary === 0 ? defaultConfig.baseSalary : oldBaseSalary,
    bhxh: oldBhxh === 0 ? defaultConfig.bhxh : oldBhxh,
    standardDaysPerMonth: oldStandardDays === 26 ? null : oldStandardDays,
    standardDaysOverrides: (source.standardDaysOverrides as Record<string, number> | undefined) ?? {},
    parkingSessionsOverrides: (source.parkingSessionsOverrides as Record<string, number> | undefined) ?? {},
    otRates: {
      ...defaultConfig.otRates,
      ...oldRates,
      holidayRate: typeof oldRates.holidayRate === "number" ? oldRates.holidayRate : typeof oldRates.holiday === "number" ? oldRates.holiday : defaultConfig.otRates.holidayRate,
      dayOffNightRate: defaultConfig.otRates.dayOffNightRate,
    },
    night: {
      ...defaultConfig.night,
      ...oldNight,
      nightRate: typeof oldNight.nightRate === "number" ? oldNight.nightRate : defaultConfig.night.nightRate,
    },
    tax: {
      ...defaultConfig.tax,
      ...oldTax,
      personalDeduction: oldPersonalDeduction === 11_000_000 ? defaultConfig.tax.personalDeduction : oldPersonalDeduction,
      dependentDeduction: oldDependentDeduction === 4_400_000 ? defaultConfig.tax.dependentDeduction : oldDependentDeduction,
    },
  };
};

export const getStored = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(storageKey(key));
    if (value) {
      const parsed = JSON.parse(value) as unknown;
      return (key === "config" ? migrateConfig(parsed) : parsed) as T;
    }
    if (key === "config") {
      const legacy = localStorage.getItem(legacyPrefix + key);
      if (legacy) {
        const migrated = migrateConfig(JSON.parse(legacy));
        localStorage.setItem(storageKey(key), JSON.stringify(migrated));
        return migrated as T;
      }
    }
    return fallback;
  } catch { return fallback; }
};
export const setStored = <T,>(key: string, value: T) => {
  try { localStorage.setItem(storageKey(key), JSON.stringify(value)); } catch { /* unavailable storage */ }
};
export const useLocalStorage = <T,>(key: string, fallback: T) => {
  const [value, setValue] = useState<T>(() => getStored(key, fallback));
  const activeKey = useRef(key);
  const skipPersist = useRef(false);
  useEffect(() => {
    if (activeKey.current !== key) {
      activeKey.current = key;
      skipPersist.current = true;
      setValue(getStored(key, fallback));
      return;
    }
    if (skipPersist.current) {
      skipPersist.current = false;
      return;
    }
    setStored(key, value);
  }, [key, value, fallback]);
  return [value, setValue] as const;
};
export const exportStorage = () => {
  try {
    const data: Record<string, unknown> = {};
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key?.startsWith(prefix)) data[key] = JSON.parse(localStorage.getItem(key) ?? "null");
    }
    return JSON.stringify(data, null, 2);
  } catch { return "{}"; }
};
export const importStorage = (json: string) => {
  try {
    const data = JSON.parse(json) as Record<string, unknown>;
    Object.entries(data).forEach(([key, value]) => {
      if (key.startsWith(prefix)) localStorage.setItem(key, JSON.stringify(value));
    });
    return true;
  } catch { return false; }
};
