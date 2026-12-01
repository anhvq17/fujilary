import { useEffect, useRef, useState } from "react";

const prefix = "fujilary:v1:";
export const getStored = <T,>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(prefix + key);
    return value ? JSON.parse(value) as T : fallback;
  } catch { return fallback; }
};
export const setStored = <T,>(key: string, value: T) => {
  try { localStorage.setItem(prefix + key, JSON.stringify(value)); } catch { /* unavailable storage */ }
};
export const useLocalStorage = <T,>(key: string, fallback: T) => {
  const [value, setValue] = useState<T>(() => getStored(key, fallback));
  const activeKey = useRef(key);
  useEffect(() => {
    if (activeKey.current !== key) {
      activeKey.current = key;
      setValue(getStored(key, fallback));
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
