import { useTracker } from "../useTracker";
import { PageTitle } from "../ui";
import { cardClass } from "../styles";
import { formatVnd } from "../../../utils/summary";
import { standardDaysFor } from "../../../utils/attendance";

export default function Salary() {
  const { month, summary, config, setConfig } = useTracker();
  const monthDisplay = `${month.slice(5)}/${month.slice(0, 4)}`;
  const standardDays = standardDaysFor(month, config);
  const hourlyRate = config.baseSalary / (Math.max(standardDays, 1) * config.standardHoursPerDay);
  const rows = [
    ["Lương cơ bản", formatVnd(summary.baseSalary), "Lương cơ bản, chỉ giảm theo ngày nghỉ không lương khi bật prorate"],
    ["OT", formatVnd(summary.otPay), "Tổng giờ OT × đơn giá giờ × hệ số; làm tròn ở tổng tháng"],
    ["Gửi xe", formatVnd(summary.parking), "Buổi Văn phòng × phí gửi xe"],
    ["Phụ cấp khác", formatVnd(summary.otherAllowances), "Tổng các khoản phụ cấp trong Cài đặt"],
    ["Tổng thu nhập", formatVnd(summary.grossIncome), "Lương theo công + OT + gửi xe + phụ cấp"],
    ["BHXH", `- ${formatVnd(summary.bhxh)}`, "Khoản cố định trong cấu hình"],
    ["Thực lĩnh", formatVnd(summary.netSalary), "Tổng thu nhập − BHXH"],
  ];
  const resetParking = () => {
    const next = { ...config.parkingSessionsOverrides };
    delete next[month];
    setConfig({ ...config, parkingSessionsOverrides: next });
  };
  const resetStandardDays = () => {
    const next = { ...config.standardDaysOverrides };
    delete next[month];
    setConfig({ ...config, standardDaysOverrides: next });
  };
  return (
    <div className="space-y-4">
      <PageTitle title={`Lương · ${monthDisplay}`} />
      <div className={cardClass}>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-base font-semibold">Chi tiết lương</h2>
          <div className="text-right text-sm text-white/50">
            <p>Ngày chuẩn tháng này: {standardDays} <button type="button" onClick={resetStandardDays} className="ml-2 text-[#b8acd9] hover:text-white">Tự đếm lại</button></p>
            <p>Gửi xe: {summary.parkingSessions} buổi {config.parkingSessionsOverrides[month] !== undefined && <button type="button" onClick={resetParking} className="ml-2 text-[#b8acd9] hover:text-white">Tự đếm</button>}</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-[#b8acd9]">Đơn giá giờ = {formatVnd(config.baseSalary)} / ({standardDays} × {config.standardHoursPerDay}) = {formatVnd(hourlyRate)}.</p>
        <div className="mt-4 divide-y divide-white/10">
          {rows.map(([label, value, formula]) => (
            <div key={label} className="grid gap-1 py-3 sm:grid-cols-[1fr_auto_1.4fr] sm:items-center">
              <span>{label}</span>
              <strong className={label === "Thực lĩnh" ? "text-xl text-[#d7cff0]" : "text-lg"}>{value}</strong>
              <span className="text-xs text-white/40 sm:text-right">{formula}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-white/50">Thuế TNCN hiện không được tính theo phạm vi ứng dụng; thực lĩnh chỉ trừ BHXH.</p>
      </div>
    </div>
  );
}
