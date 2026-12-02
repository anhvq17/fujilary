import { useState, type ChangeEvent } from "react";
import { defaultConfig } from "../../../data/defaultConfig";
import { exportStorage, importStorage } from "../../../services/storage";
import { standardDaysFor } from "../../../utils/attendance";
import { formatVnd } from "../../../utils/summary";
import { useTracker } from "../useTracker";
import { PageTitle } from "../ui";
import { cardClass, inputClass } from "../styles";

const numberValue = (event: ChangeEvent<HTMLInputElement>) => Number(event.target.value) || 0;

export default function Settings() {
  const { month, config, setConfig } = useTracker();
  const [message, setMessage] = useState("");
  const update = (changes: Partial<typeof config>) => setConfig({ ...config, ...changes });
  const field = (label: string, value: number, onChange: (event: ChangeEvent<HTMLInputElement>) => void, note?: string) => (
    <label className="text-sm text-white/70">
      {label}
      <input className={`${inputClass} mt-2`} type="number" value={value} onChange={onChange} />
      {note && <span className="mt-1 block text-xs text-white/45">{note}</span>}
    </label>
  );
  const reset = () => {
    if (window.confirm("Khôi phục toàn bộ cấu hình mặc định?")) setConfig(defaultConfig);
  };
  const download = () => {
    const blob = new Blob([exportStorage()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "fujilary-backup.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const importFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    void file.text().then((text) => setMessage(importStorage(text) ? "Đã nhập dữ liệu. Tải lại trang để áp dụng." : "File JSON không hợp lệ."));
  };
  const days = config.standardDaysOverrides[month] ?? standardDaysFor(month, config);
  const hourlyRate = config.baseSalary / (Math.max(days, 1) * config.standardHoursPerDay);

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Thiết lập cách tính và dữ liệu" title="Cài đặt" />
      <div className={cardClass}>
        <h2 className="font-impact text-2xl">Lương & BHXH</h2>
        <p className="mt-2 text-sm text-white/50">Các giá trị này được dùng để tính lương tháng đang chọn.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {field("Lương cơ bản", config.baseSalary, (event) => update({ baseSalary: numberValue(event) }))}
          {field("BHXH cố định", config.bhxh, (event) => update({ bhxh: numberValue(event) }))}
          {field("Ngày công chuẩn tháng này", days, (event) => update({ standardDaysOverrides: { ...config.standardDaysOverrides, [month]: numberValue(event) } }), "Cho phép điều chỉnh riêng theo từng tháng.")}
          {field("Giờ chuẩn/ngày", config.standardHoursPerDay, (event) => update({ standardHoursPerDay: numberValue(event) }), "Thông thường là 8 giờ.")}
        </div>
        <p className="mt-4 text-sm text-[#b8acd9]">Đơn giá giờ tháng này: {formatVnd(hourlyRate)} = {formatVnd(config.baseSalary)} / ({days} × {config.standardHoursPerDay}).</p>
      </div>
      <div className={cardClass}>
        <h2 className="font-impact text-2xl">Gửi xe</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {field("Giá mỗi buổi", config.parkingPerSession, (event) => update({ parkingPerSession: numberValue(event) }), "Tự động đếm từ ngày Văn phòng; có thể ghi đè theo tháng ở trang Lương.")}
          {field("Số buổi ghi đè tháng này", config.parkingSessionsOverrides[month] ?? 0, (event) => update({ parkingSessionsOverrides: { ...config.parkingSessionsOverrides, [month]: numberValue(event) } }), "Xóa ghi đè ở trang Lương để quay về số tự động.")}
        </div>
      </div>
      <div className={cardClass}>
        <h2 className="font-impact text-2xl">Hệ số OT</h2>
        <p className="mt-2 text-sm text-white/50">OT ngày thường trước 22:00, ban đêm từ 22:00; tiền OT làm tròn ở tổng tháng.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {field("Ngày thường · đã đối chiếu", config.otRates.weekday, (event) => update({ otRates: { ...config.otRates, weekday: numberValue(event) } }))}
          {field("Ban đêm · đã đối chiếu", config.night.nightRate, (event) => update({ night: { ...config.night, nightRate: numberValue(event) } }))}
          {field("Ngày nghỉ · đã đối chiếu", config.otRates.dayOff, (event) => update({ otRates: { ...config.otRates, dayOff: numberValue(event) } }))}
          {field("Ngày lễ", config.otRates.holidayRate, (event) => update({ otRates: { ...config.otRates, holidayRate: numberValue(event) } }), "Chưa xác nhận bằng bảng lương.")}
          {field("Đêm ngày nghỉ", config.otRates.dayOffNightRate, (event) => update({ otRates: { ...config.otRates, dayOffNightRate: numberValue(event) } }), "Chưa xác nhận riêng bằng bảng lương.")}
        </div>
      </div>
      <div className={cardClass}>
        <h2 className="font-impact text-2xl">Ban đêm</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <label className="text-sm text-white/70">Giờ bắt đầu<input className={`${inputClass} mt-2`} type="text" inputMode="numeric" value={config.night.nightStart} onChange={(event) => update({ night: { ...config.night, nightStart: event.target.value } })} /></label>
          <label className="text-sm text-white/70">Giờ kết thúc<input className={`${inputClass} mt-2`} type="text" inputMode="numeric" value={config.night.nightEnd} onChange={(event) => update({ night: { ...config.night, nightEnd: event.target.value } })} /></label>
          <label className="flex items-center gap-2 self-end pb-3 text-sm text-white/70"><input type="checkbox" checked={config.night.enabled} onChange={(event) => update({ night: { ...config.night, enabled: event.target.checked } })} /> Tính giờ ban đêm</label>
        </div>
      </div>
      <div className={cardClass}>
        <h2 className="font-impact text-2xl">Prorate</h2>
        <label className="mt-4 flex items-center gap-2 text-sm text-white/70"><input type="checkbox" checked={config.prorateBaseSalary} onChange={(event) => update({ prorateBaseSalary: event.target.checked })} /> Chỉ trừ ngày nghỉ không lương khi tính lương cơ bản</label>
        <p className="mt-2 text-xs text-white/45">Ngày chưa nhập công không bị tính là vắng; Nghỉ phép và ngày lễ vẫn hưởng nguyên lương.</p>
      </div>
      <div className={cardClass}>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm hover:bg-white/10">Khôi phục mặc định</button>
          <button type="button" onClick={download} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm hover:bg-white/10">Export JSON</button>
          <label className="cursor-pointer rounded-xl border border-white/10 px-4 py-2.5 text-sm hover:bg-white/10">Import JSON<input type="file" accept=".json,application/json" className="hidden" onChange={importFile} /></label>
        </div>
        {message && <p className="mt-3 text-sm text-[#b8acd9]">{message}</p>}
      </div>
      <AllowanceSettings />
    </div>
  );
}

function AllowanceSettings() {
  const { config, setConfig } = useTracker();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const add = () => {
    if (!name.trim() || !amount) return;
    setConfig({ ...config, otherAllowances: [...config.otherAllowances, { name: name.trim(), amount: Number(amount) }] });
    setName("");
    setAmount("");
  };
  return (
    <div className={cardClass}>
      <h2 className="font-impact text-2xl">Phụ cấp khác</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_180px_auto]">
        <input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} placeholder="Tên phụ cấp" />
        <input className={inputClass} type="number" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="Số tiền" />
        <button type="button" onClick={add} className="rounded-xl bg-[#5f518e] px-4 py-2.5 text-sm hover:bg-[#6e5fa4]">Thêm</button>
      </div>
      <div className="mt-4 divide-y divide-white/10">
        {config.otherAllowances.map((allowance, index) => (
          <div key={`${allowance.name}-${index}`} className="flex items-center justify-between py-3 text-sm">
            <span>{allowance.name}</span>
            <span>{formatVnd(allowance.amount)} <button type="button" onClick={() => setConfig({ ...config, otherAllowances: config.otherAllowances.filter((_, itemIndex) => itemIndex !== index) })} className="ml-3 text-rose-300 hover:text-rose-200">Xóa</button></span>
          </div>
        ))}
      </div>
    </div>
  );
}
