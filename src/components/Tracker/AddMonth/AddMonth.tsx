import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { computePayslipTotals } from "../../../utils/payslip";
import type { MonthRecord, PayslipFields } from "../../../types/payroll";
import { currentMonth, localTimestamp, shiftMonth } from "../../../utils/date";
import { useTracker } from "../useTracker";
import { PageTitle } from "../ui";
import { cardClass, inputClass } from "../styles";

type FormState = PayslipFields & { month: string; officialDays: number; leaveDays: number; otHours: number; remoteDays: number; parkingSessions: number; note: string; };
const emptyForm = (month: string, bhxh: number, parkingPerSession: number): FormState => ({ month, officialDays: 0, leaveDays: 0, otHours: 0, remoteDays: 0, parkingSessions: 1, baseByDays: 0, otPay: 0, bonus: 0, kpi: 0, otherPay: 0, onsiteAllowance: 0, responsibilityAllowance: 0, trainingSupport: 0, parking: parkingPerSession, otherAllowances: 0, bhxh, pit: 0, debt: 0, advance: 0, backPay: 0, note: "" });
const incomeFields: Array<[keyof PayslipFields, string]> = [["baseByDays", "Lương theo ngày công"], ["otPay", "Lương thêm giờ"], ["otherAllowances", "Phụ cấp khác"]];
const deductionFields: Array<[keyof PayslipFields, string]> = [["bhxh", "BHXH"]];

const quantityKeys = new Set<keyof FormState>(["officialDays", "leaveDays", "otHours", "remoteDays", "parkingSessions"]);

const parseInputNumber = (key: keyof FormState, value: string) => {
  const raw = value.trim().replace(/\s/g, "");
  if (!raw) return 0;
  const normalized = quantityKeys.has(key)
    ? raw.includes(",") && !raw.includes(".") ? raw.replace(",", ".") : raw.replace(/,/g, "")
    : raw.replace(/[.,]/g, "");
  return Math.max(0, Number(normalized) || 0);
};

export default function AddMonth() {
  const { config, records, setRecords } = useTracker();
  const navigate = useNavigate();
  const location = useLocation();
  const initialMonth = new URLSearchParams(location.search).get("edit") ?? currentMonth();
  const [form, setForm] = useState<FormState>(() => emptyForm(initialMonth, config.bhxh, config.parkingPerSession));
  const [draftValues, setDraftValues] = useState<Partial<Record<keyof FormState, string>>>({});
  useEffect(() => {
    const editing = records.find((record) => record.month === initialMonth);
    if (!editing) return;
    setForm({ ...emptyForm(initialMonth, config.bhxh, config.parkingPerSession), ...editing, baseByDays: editing.baseByDays ?? 0, otPay: editing.otPay ?? 0, bonus: 0, kpi: 0, otherPay: 0, onsiteAllowance: 0, responsibilityAllowance: 0, trainingSupport: 0, parking: editing.parking ?? config.parkingPerSession, otherAllowances: editing.otherAllowances ?? 0, bhxh: editing.bhxh ?? config.bhxh, pit: 0, debt: 0, advance: 0, backPay: 0, note: editing.note ?? "" });
  }, [initialMonth, records, config.baseSalary, config.bhxh, config.parkingPerSession]);
  const totals = useMemo(() => computePayslipTotals(form), [form]);
  const update = (key: keyof FormState, value: string) => setForm((current) => {
    if (key === "month" || key === "note") return { ...current, [key]: value };
    const numericValue = parseInputNumber(key, value);
    return { ...current, [key]: numericValue, ...(key === "parkingSessions" ? { parking: numericValue * config.parkingPerSession } : {}) };
  });
  const updateNumberInput = (key: keyof FormState, value: string) => {
    setDraftValues((current) => ({ ...current, [key]: value }));
    if (!/[.,]$/.test(value.trim())) update(key, value);
  };
  const commitNumberInput = (key: keyof FormState) => {
    const value = draftValues[key];
    if (value === undefined) return;
    update(key, value);
    setDraftValues((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  };
  const save = (next: boolean) => {
    const existing = records.some((record) => record.month === form.month && record.month !== initialMonth);
    if (existing && !window.confirm("Tháng này đã tồn tại. Ghi đè bản ghi?")) return;
    const record: MonthRecord = { source: "manual", ...form, gross: totals.gross, net: totals.net, actualSalary: totals.net, status: "verified", updatedAt: localTimestamp(), note: form.note };
    setRecords([...records.filter((item) => item.month !== form.month), record]);
    if (next) setForm(emptyForm(shiftMonth(form.month, 1), config.bhxh, config.parkingPerSession)); else navigate("/archive");
  };
  const numberInput = (key: keyof FormState, label: string) => <label className="text-xs text-app-muted">{label}<input className={`${inputClass} mt-1`} type="text" inputMode="decimal" value={draftValues[key] ?? String(form[key] as number)} onChange={(event) => updateNumberInput(key, event.target.value)} onBlur={() => commitNumberInput(key)} /></label>;
  return <div className="space-y-4"><PageTitle title="Nhập tháng cũ" /><section className={`${cardClass} grid gap-4 lg:grid-cols-4`}><label className="text-xs text-app-muted">Tháng<input className={`${inputClass} mt-1`} type="month" value={form.month} onChange={(event) => update("month", event.target.value)} /></label><div className="space-y-2"><h2 className="font-semibold">Công & giờ</h2>{numberInput("officialDays", "Công chính thức")}{numberInput("leaveDays", "Công phép")}{numberInput("otHours", "Giờ OT")}{numberInput("remoteDays", "Ngày remote")}{numberInput("parkingSessions", "Buổi gửi xe")}</div><div className="space-y-2"><h2 className="font-semibold">Thu nhập</h2>{incomeFields.map(([key, label]) => <span key={key}>{numberInput(key, label)}</span>)}<p className="text-xs text-app-muted">Gửi xe tự động: {form.parking.toLocaleString("vi-VN")} ({config.parkingPerSession.toLocaleString("vi-VN")}/buổi)</p></div><div className="space-y-2"><h2 className="font-semibold">Khấu trừ & khác</h2>{deductionFields.map(([key, label]) => <span key={key}>{numberInput(key, label)}</span>)}</div></section><section className={`${cardClass} space-y-3`}><div className="grid gap-3 sm:grid-cols-3"><div><p className="text-xs text-app-muted">Tổng thu nhập</p><p className="text-2xl font-impact">{totals.gross.toLocaleString("vi-VN")}</p></div><label className="text-xs text-app-muted">Thực lĩnh sau BHXH (tự tính)<input className={`${inputClass} mt-1`} type="text" readOnly value={totals.net.toLocaleString("vi-VN")} /></label><p className="text-xs text-app-muted">Tự động cập nhật theo các khoản đã nhập</p></div><textarea className={`${inputClass} min-h-20`} placeholder="Ghi chú phụ cấp khác / ghi chú" value={form.note} onChange={(event) => update("note", event.target.value)} /><div className="flex flex-wrap gap-2"><button type="button" className="rounded-lg bg-app-accent px-4 py-2 text-sm" onClick={() => save(false)}>Thêm vào kho</button><button type="button" className="rounded-lg border border-app-border px-4 py-2 text-sm" onClick={() => save(true)}>Thêm & nhập tháng tiếp theo</button></div></section></div>;
}
