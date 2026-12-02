import { useState } from "react";
import { createMonthSummary, formatVnd, monthLabel } from "../../../utils/summary";
import { localTimestamp } from "../../../utils/date";
import type { MonthRecord, SalarySummary } from "../../../types/payroll";
import { useTracker } from "../useTracker";
import { PageTitle } from "../ui";
import { cardClass, inputClass } from "../styles";

const emptySnapshot = (netSalary: number, overrides: Partial<SalarySummary> = {}): SalarySummary => ({
  baseSalary: 0,
  otPay: 0,
  parking: 0,
  otherAllowances: 0,
  grossIncome: netSalary,
  bhxh: 0,
  taxableIncome: 0,
  pit: 0,
  netSalary,
  otHours: 0,
  remoteDays: 0,
  parkingSessions: 0,
  workedDays: 0,
  unpaidDays: 0,
  ...overrides,
});

export default function History() {
  const { month, summary, records, setRecords } = useTracker();
  const [actual, setActual] = useState("");
  const [message, setMessage] = useState("");
  const [oldMonth, setOldMonth] = useState("");
  const [oldExpected, setOldExpected] = useState("");
  const [oldActual, setOldActual] = useState("");
  const [oldOt, setOldOt] = useState("");
  const [oldRemote, setOldRemote] = useState("");
  const [oldParking, setOldParking] = useState("");
  const [oldNote, setOldNote] = useState("");
  const current = records.find((record) => record.month === month);

  const update = (recordMonth: string, changes: Partial<MonthRecord>) => {
    setRecords(records.map((record) => record.month === recordMonth
      ? { ...record, ...changes, updatedAt: localTimestamp() }
      : record));
  };

  const closeMonth = () => {
    const record: MonthRecord = {
      month,
      actualSalary: actual ? Number(actual) : current?.actualSalary,
      note: current?.note || createMonthSummary(month, summary),
      status: current?.status ?? "pending",
      snapshot: summary,
      updatedAt: localTimestamp(),
    };
    setRecords([...records.filter((item) => item.month !== month), record]);
    setMessage("Đã lưu snapshot tháng.");
  };

  const addOld = () => {
    if (!oldMonth || !oldActual) return;
    const existing = records.some((record) => record.month === oldMonth);
    if (existing && !window.confirm("Tháng này đã tồn tại. Ghi đè bản ghi lịch sử?")) return;
    const actualValue = Number(oldActual);
    const expectedValue = oldExpected ? Number(oldExpected) : actualValue;
    const oldRecord: MonthRecord = {
      month: oldMonth,
      actualSalary: actualValue,
      note: oldNote,
      status: "verified",
      snapshot: emptySnapshot(expectedValue, {
        grossIncome: expectedValue,
        netSalary: expectedValue,
        otHours: Number(oldOt) || 0,
        remoteDays: Number(oldRemote) || 0,
        parkingSessions: Number(oldParking) || 0,
      }),
      updatedAt: localTimestamp(),
    };
    setRecords([...records.filter((record) => record.month !== oldMonth), oldRecord]);
    setOldMonth("");
    setOldExpected("");
    setOldActual("");
    setOldOt("");
    setOldRemote("");
    setOldParking("");
    setOldNote("");
  };

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Snapshot các tháng" title="Lịch sử" />
      <div className={cardClass}>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-sm text-white/70">
            Lương thực tế trong phiếu lương
            <input className={`${inputClass} mt-2`} type="number" value={actual} onChange={(event) => setActual(event.target.value)} placeholder="Ví dụ: 12000000" />
          </label>
          <button type="button" onClick={closeMonth} className="rounded-xl bg-[#5f518e] px-4 py-2.5 text-sm hover:bg-[#6e5fa4]">Chốt tháng</button>
          {message && <span className="text-sm text-[#b8acd9]">{message}</span>}
        </div>
      </div>

      <div className={cardClass}>
        <h2 className="font-impact text-2xl">Thêm tháng cũ</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input className={inputClass} type="month" value={oldMonth} onChange={(event) => setOldMonth(event.target.value)} aria-label="Tháng cũ" />
          <input className={inputClass} type="number" value={oldExpected} onChange={(event) => setOldExpected(event.target.value)} placeholder="Lương dự kiến (tùy chọn)" aria-label="Lương dự kiến tháng cũ" />
          <input className={inputClass} type="number" value={oldActual} onChange={(event) => setOldActual(event.target.value)} placeholder="Lương thực tế" aria-label="Lương thực tế tháng cũ" />
          <input className={inputClass} type="number" value={oldOt} onChange={(event) => setOldOt(event.target.value)} placeholder="Tổng giờ OT" aria-label="Tổng giờ OT tháng cũ" />
          <input className={inputClass} type="number" value={oldRemote} onChange={(event) => setOldRemote(event.target.value)} placeholder="Số ngày remote" aria-label="Số ngày remote tháng cũ" />
          <input className={inputClass} type="number" value={oldParking} onChange={(event) => setOldParking(event.target.value)} placeholder="Số buổi gửi xe" aria-label="Số buổi gửi xe tháng cũ" />
          <input className={inputClass} value={oldNote} onChange={(event) => setOldNote(event.target.value)} placeholder="Ghi chú" aria-label="Ghi chú tháng cũ" />
          <button type="button" onClick={addOld} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm hover:bg-white/10">Thêm</button>
        </div>
      </div>

      {current && <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-impact text-2xl">Nhật ký {monthLabel(month)}</h2>
          <button type="button" onClick={() => update(month, { note: createMonthSummary(month, summary) })} className="rounded-xl border border-white/10 px-3 py-2 text-sm hover:bg-white/10">Tạo lại ghi chú tự động</button>
        </div>
        <textarea className={`${inputClass} mt-4 min-h-24`} value={current.note} onChange={(event) => update(month, { note: event.target.value })} aria-label="Ghi chú tháng" />
      </div>}

      <div className={`${cardClass} overflow-x-auto`}>
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="text-white/50"><tr><th className="pb-3">Tháng</th><th>Lương dự kiến</th><th>Lương thực tế</th><th>Chênh lệch</th><th>OT</th><th>Remote</th><th>Buổi gửi xe</th><th>Trạng thái</th></tr></thead>
          <tbody className="divide-y divide-white/10">
            {[...records].sort((a, b) => b.month.localeCompare(a.month)).map((record) => {
              const expected = record.snapshot?.netSalary ?? 0;
              const difference = record.actualSalary === undefined ? undefined : record.actualSalary - expected;
              return <tr key={record.month}>
                <td className="py-3">{monthLabel(record.month)}</td>
                <td>{record.snapshot ? formatVnd(expected) : "—"}</td>
                <td><input className="w-32 rounded-lg border border-white/10 bg-black/30 px-2 py-1" type="number" value={record.actualSalary ?? ""} onChange={(event) => update(record.month, { actualSalary: event.target.value ? Number(event.target.value) : undefined })} aria-label={`Lương thực tế ${record.month}`} /></td>
                <td className={difference === undefined ? "text-white/50" : difference >= 0 ? "text-emerald-300" : "text-rose-300"}>{difference === undefined ? "—" : formatVnd(difference)}</td>
                <td>{record.snapshot?.otHours.toFixed(1) ?? "—"} giờ</td>
                <td>{record.snapshot?.remoteDays ?? "—"} ngày</td>
                <td>{record.snapshot?.parkingSessions ?? "—"}</td>
                <td><div className="flex items-center gap-2"><select value={record.status} onChange={(event) => update(record.month, { status: event.target.value as MonthRecord["status"] })} className="rounded-lg border border-white/10 bg-black/30 px-2 py-1 text-white"><option value="pending">Chờ đối chiếu</option><option value="verified">Đã đối chiếu</option></select><button type="button" aria-label={`Xóa bản ghi ${record.month}`} onClick={() => { if (window.confirm(`Xóa bản ghi lịch sử ${monthLabel(record.month)}? Dữ liệu chấm công và OT sẽ được giữ nguyên.`)) setRecords(records.filter((item) => item.month !== record.month)); }} className="rounded-lg border border-rose-300/30 px-2 py-1 text-rose-300 hover:bg-rose-300/10">Xóa</button></div></td>
              </tr>;
            })}
          </tbody>
        </table>
        {records.length === 0 && <p className="py-5 text-sm text-white/50">Chưa có snapshot. Hãy chốt tháng sau khi đối chiếu.</p>}
        <p className="mt-4 text-xs text-white/40">Xóa chỉ bỏ bản ghi lịch sử, lương thực tế và ghi chú; dữ liệu chấm công và OT của tháng vẫn được giữ nguyên.</p>
      </div>
    </div>
  );
}

