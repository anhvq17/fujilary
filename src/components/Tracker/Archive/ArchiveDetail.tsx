import { Link, useNavigate, useParams } from "react-router-dom";
import { useTracker } from "../useTracker";
import { PageTitle } from "../ui";
import { cardClass } from "../styles";
import { labels } from "./labels";

const money = (value = 0) => `${Math.round(value).toLocaleString("vi-VN")}`;
export default function ArchiveDetail() {
  const { month } = useParams();
  const navigate = useNavigate();
  const { records, setRecords } = useTracker();
  const record = records.find((item) => item.month === month);
  if (!record) return <section className={cardClass}><p>Không tìm thấy bản ghi.</p><Link className="mt-3 inline-block text-app-accent" to="/archive">Về kho lưu trữ</Link></section>;
  const remove = () => { if (window.confirm("Xóa bản ghi này khỏi kho? Dữ liệu chấm công và OT không bị xóa.")) { setRecords(records.filter((item) => item.month !== record.month)); navigate("/archive"); } };
  const base = record.baseByDays ?? record.snapshot?.baseSalary ?? 0;
  const ot = record.otPay ?? record.snapshot?.otPay ?? 0;
  const parking = record.parking ?? record.snapshot?.parking ?? 0;
  const net = record.net ?? record.actualSalary ?? record.snapshot?.netSalary ?? 0;
  return <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><Link className="rounded-lg border border-app-border px-3 py-2 text-sm" to="/archive">← Quay lại</Link><PageTitle title={`Phiếu lương · ${Number(record.month.slice(5))}/${record.month.slice(0, 4)}`} /></div><div className="flex gap-2"><Link className="rounded-lg border border-app-border px-3 py-2 text-sm" to={`/add-month?edit=${record.month}`}>Sửa</Link><button type="button" className="rounded-lg border border-app-danger px-3 py-2 text-sm text-app-danger" onClick={remove}>Xóa</button></div></div><section className={`${cardClass} grid gap-4 sm:grid-cols-2`}><div><h2 className="font-semibold">Thu nhập</h2><p className="mt-2 text-sm">Lương theo công <strong>{money(base)}</strong></p><p className="text-sm">OT <strong>{money(ot)}</strong></p><p className="text-sm">Gửi xe <strong>{money(parking)}</strong></p><p className="text-sm">Phụ cấp khác <strong>{money(record.otherAllowances)}</strong></p><p className="mt-2 border-t border-app-border pt-2 text-sm">Tổng <strong>{money(record.gross ?? base + ot + parking)}</strong></p></div><div><h2 className="font-semibold">Khấu trừ & tổng kết</h2><p className="mt-2 text-sm">BHXH <strong>{money(record.bhxh ?? record.snapshot?.bhxh)}</strong></p><p className="text-sm">Thuế TNCN <strong>{money(record.pit)}</strong></p><p className="text-sm">Công {record.officialDays ?? 0} · OT {record.otHours ?? 0} giờ · Remote {record.remoteDays ?? 0} ngày · Xe {record.parkingSessions ?? 0} buổi</p><p className="mt-4 text-3xl font-impact text-app-accent">{money(net)}</p><p className="text-xs text-app-muted">Thực lĩnh · {record.source === "manual" ? "Nhập tay" : "Chấm trong app"}</p></div></section>{record.note && <section className={cardClass}><h2 className="font-semibold">Ghi chú</h2><p className="mt-2 text-sm text-app-muted">{record.note}</p></section>}{record.source === "tracked" && record.attendance && <section className={cardClass}><h2 className="font-semibold">Lịch chấm công</h2><div className="mt-3 grid grid-cols-7 gap-1">{record.attendance.map((day) => <div key={day.date} className="rounded border border-app-border p-1 text-center text-xs"><span>{Number(day.date.slice(-2))}</span><span className={`mt-1 block rounded px-1 py-0.5 ${labels[day.dayType].className}`}>{labels[day.dayType].short}</span></div>)}</div>{record.shifts && record.shifts.length > 0 && <div className="mt-4 space-y-1 text-sm">{record.shifts.map((shift) => <p key={shift.id}>{shift.date} · {shift.start}–{shift.end}</p>)}</div>}</section>}</div>;
}
