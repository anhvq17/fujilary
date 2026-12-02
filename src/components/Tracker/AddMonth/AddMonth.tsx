import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { computePayslipTotals } from "../../../utils/payslip";
import type { MonthRecord, PayslipFields } from "../../../types/payroll";
import { currentMonth, localTimestamp, shiftMonth } from "../../../utils/date";
import { useTracker } from "../useTracker";
import { PageTitle } from "../ui";
import { cardClass, inputClass } from "../styles";

type FormState = PayslipFields & { month: string; officialDays: number; leaveDays: number; otHours: number; remoteDays: number; parkingSessions: number; note: string; };
const emptyForm = (month: string, bhxh: number): FormState => ({ month, officialDays: 0, leaveDays: 0, otHours: 0, remoteDays: 0, parkingSessions: 0, baseByDays: 0, otPay: 0, bonus: 0, kpi: 0, otherPay: 0, onsiteAllowance: 0, responsibilityAllowance: 0, trainingSupport: 0, parking: 0, otherAllowances: 0, bhxh, pit: 0, debt: 0, advance: 0, backPay: 0, note: "" });
const incomeFields: Array<[keyof PayslipFields, string]> = [["baseByDays", "Lương theo ngày công"], ["otPay", "Lương thêm giờ"], ["bonus", "Thưởng"], ["kpi", "KPI"], ["otherPay", "Khác"], ["onsiteAllowance", "Phụ cấp onsite"], ["responsibilityAllowance", "Phụ cấp trách nhiệm"], ["trainingSupport", "Hỗ trợ đào tạo"], ["parking", "Gửi xe"], ["otherAllowances", "Phụ cấp khác"]];
const deductionFields: Array<[keyof PayslipFields, string]> = [["bhxh", "BHXH"], ["pit", "Thuế TNCN"], ["debt", "Truy thu / công nợ"], ["advance", "Tạm ứng"], ["backPay", "Truy lĩnh"]];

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
  const [form, setForm] = useState<FormState>(() => emptyForm(initialMonth, config.bhxh));
  const [manualNet, setManualNet] = useState<number | null>(null);
  useEffect(() => {
    const editing = records.find((record) => record.month === initialMonth);
    if (!editing) return;
    setForm({ ...emptyForm(initialMonth, config.bhxh), ...editing, baseByDays: editing.baseByDays ?? 0, otPay: editing.otPay ?? 0, parking: editing.parking ?? 0, otherAllowances: editing.otherAllowances ?? 0, bhxh: editing.bhxh ?? config.bhxh, pit: editing.pit ?? 0, debt: editing.debt ?? 0, advance: editing.advance ?? 0, backPay: editing.backPay ?? 0, note: editing.note ?? "" });
    setManualNet(editing.net ?? null);
  }, [initialMonth, records, config.baseSalary, config.bhxh]);
  const totals = useMemo(() => computePayslipTotals(form), [form]);
  const update = (key: keyof FormState, value: string) => setForm((current) => ({ ...current, [key]: key === "month" || key === "note" ? value : parseInputNumber(key, value) }));
  const save = (next: boolean) => {
    const existing = records.some((record) => record.month === form.month && record.month !== initialMonth);
    if (existing && !window.confirm("Tháng này đã tồn tại. Ghi đè bản ghi?")) return;
    const record: MonthRecord = { source: "manual", ...form, gross: totals.gross, net: manualNet ?? totals.net, actualSalary: manualNet ?? undefined, status: "verified", updatedAt: localTimestamp(), note: form.note };
    setRecords([...records.filter((item) => item.month !== form.month), record]);
    if (next) setForm(emptyForm(shiftMonth(form.month, 1), config.bhxh)); else navigate("/archive");
  };
  const numberInput = (key: keyof FormState, label: string) => <label className="text-xs text-app-muted">{label}<input className={`${inputClass} mt-1`} type="text" inputMode="decimal" value={form[key] as number} onChange={(event) => update(key, event.target.value)} /></label>;
  return <div className="space-y-4"><PageTitle title="Nhập tháng cũ" /><section className={`${cardClass} grid gap-4 lg:grid-cols-4`}><label className="text-xs text-app-muted">Tháng<input className={`${inputClass} mt-1`} type="month" value={form.month} onChange={(event) => update("month", event.target.value)} /></label><div className="space-y-2"><h2 className="font-semibold">Công & giờ</h2>{numberInput("officialDays", "Công chính thức")}{numberInput("leaveDays", "Công phép")}{numberInput("otHours", "Giờ OT")}{numberInput("remoteDays", "Ngày remote")}{numberInput("parkingSessions", "Buổi gửi xe")}</div><div className="space-y-2"><h2 className="font-semibold">Thu nhập</h2>{incomeFields.map(([key, label]) => <span key={key}>{numberInput(key, label)}</span>)}</div><div className="space-y-2"><h2 className="font-semibold">Khấu trừ & khác</h2>{deductionFields.map(([key, label]) => <span key={key}>{numberInput(key, label)}</span>)}</div></section><section className={`${cardClass} space-y-3`}><div className="grid gap-3 sm:grid-cols-3"><div><p className="text-xs text-app-muted">Tổng thu nhập</p><p className="text-2xl font-impact">{totals.gross.toLocaleString("vi-VN")}</p></div><label className="text-xs text-app-muted">Thực lĩnh ghi trên phiếu (tùy chọn)<input className={`${inputClass} mt-1`} type="text" inputMode="decimal" value={manualNet ?? ""} onChange={(event) => setManualNet(event.target.value ? parseInputNumber("baseByDays", event.target.value) : null)} /></label><p className="text-xs text-app-muted">Tự tính: {totals.net.toLocaleString("vi-VN")}{manualNet !== null && " · đã sửa tay"}</p></div><textarea className={`${inputClass} min-h-20`} placeholder="Ghi chú" value={form.note} onChange={(event) => update("note", event.target.value)} /><div className="flex flex-wrap gap-2"><button type="button" className="rounded-lg bg-app-accent px-4 py-2 text-sm" onClick={() => save(false)}>Thêm vào kho</button><button type="button" className="rounded-lg border border-app-border px-4 py-2 text-sm" onClick={() => save(true)}>Thêm & nhập tháng tiếp theo</button></div></section></div>;
}
