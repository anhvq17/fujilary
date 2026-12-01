import { useTracker } from "../useTracker";
import { PageTitle } from "../ui";
import { cardClass } from "../styles";
import { formatVnd } from "../../../utils/summary";
import { standardDaysFor } from "../../../utils/attendance";

export default function Salary() {
  const { month, summary, config, setConfig } = useTracker();
  const rows = [
    ["Lương cơ bản", formatVnd(summary.baseSalary), "Lương cơ bản − (ngày nghỉ không lương × đơn giá ngày) khi bật prorate"],
    ["OT", formatVnd(summary.otPay), "Giờ OT × đơn giá giờ × hệ số"],
    ["Gửi xe", formatVnd(summary.parking), "Buổi văn phòng × phí gửi xe"],
    ["Phụ cấp khác", formatVnd(summary.otherAllowances), "Tổng các khoản phụ cấp trong Cài đặt"],
    ["Tổng thu nhập", formatVnd(summary.grossIncome), "Cộng các khoản trước khấu trừ"],
    ["BHXH", `- ${formatVnd(summary.bhxh)}`, "Khoản cố định trong cấu hình"],
    ["Thuế TNCN", `- ${formatVnd(summary.pit)}`, "Thu nhập chịu thuế × biểu thuế lũy tiến"],
    ["Thực lĩnh", formatVnd(summary.netSalary), "Tổng thu nhập − BHXH − thuế"],
  ];
  const resetParking = () => { const next = { ...config.parkingSessionsOverrides }; delete next[month]; setConfig({ ...config, parkingSessionsOverrides: next }); };
  const resetStandardDays = () => { const next = { ...config.standardDaysOverrides }; delete next[month]; setConfig({ ...config, standardDaysOverrides: next }); };
  return <div className="space-y-6"><PageTitle eyebrow="Kết quả tháng đang xem" title="Lương" /><div className={cardClass}><div className="flex flex-wrap items-end justify-between gap-3"><h2 className="font-impact text-2xl">Chi tiết lương</h2><div className="text-right text-sm text-white/50"><p>Ngày chuẩn tháng này: {standardDaysFor(month, config)} <button type="button" onClick={resetStandardDays} className="ml-2 text-[#b8acd9] hover:text-white">Tự đếm lại</button></p><p>Gửi xe: {summary.parkingSessions} buổi {config.parkingSessionsOverrides[month] !== undefined && <button type="button" onClick={resetParking} className="ml-2 text-[#b8acd9] hover:text-white">Tự đếm</button>}</p></div></div><div className="mt-4 divide-y divide-white/10">{rows.map(([label, value, formula]) => <div key={label} className="grid gap-1 py-3 sm:grid-cols-[1fr_auto_1.4fr] sm:items-center"><span>{label}</span><strong className={label === "Thực lĩnh" ? "text-xl text-[#d7cff0]" : "text-lg"}>{value}</strong><span className="text-xs text-white/40 sm:text-right">{formula}</span></div>)}</div><p className="mt-4 text-sm text-amber-200/80">Thuế TNCN chỉ là dự tính, cần đối chiếu quy định công ty và phiếu lương thực tế.</p></div></div>;
}

