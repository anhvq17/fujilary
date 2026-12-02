import { Link } from "react-router-dom";
import { useTracker } from "../useTracker";
import { PageTitle } from "../ui";
import { cardClass } from "../styles";
import { formatHours } from "../../../utils/summary";

const monthText = (month: string) => `${Number(month.slice(5))}/${month.slice(0, 4)}`;
const money = (value = 0) => `${Math.round(value).toLocaleString("vi-VN")}`;

export default function Archive() {
  const { records } = useTracker();
  const sorted = [...records].sort((a, b) => b.month.localeCompare(a.month));
  const years = [...new Set(sorted.map((record) => record.month.slice(0, 4)))];
  return <div className="space-y-4"><PageTitle title="Kho lưu trữ" />{sorted.length === 0 ? <section className={`${cardClass} text-center`}><p className="text-app-muted">Chưa có bản ghi trong kho.</p><Link className="mt-3 inline-block rounded-lg bg-app-accent px-4 py-2 text-sm" to="/add-month">Nhập tháng cũ</Link></section> : years.map((year) => <section key={year} className={cardClass}><div className="mb-2 flex items-center justify-between"><h2 className="font-semibold">{year}</h2><span className="text-sm text-app-muted">{money(sorted.filter((record) => record.month.startsWith(year)).reduce((sum, record) => sum + (record.net ?? record.actualSalary ?? record.snapshot?.netSalary ?? 0), 0))}</span></div><div className="divide-y divide-app-border">{sorted.filter((record) => record.month.startsWith(year)).map((record) => <Link key={record.month} to={`/archive/${record.month}`} className="grid grid-cols-2 gap-2 py-3 text-sm transition hover:text-app-accent sm:grid-cols-5"><span>{monthText(record.month)}</span><span>{money(record.net ?? record.actualSalary ?? record.snapshot?.netSalary)}</span><span>{record.officialDays ?? record.snapshot?.workedDays ?? 0} công</span><span>{formatHours(record.otHours ?? record.snapshot?.otHours ?? 0)} giờ OT</span><span className="text-app-muted">{record.source === "manual" ? "Nhập tay" : "Chấm trong app"}</span></Link>)}</div></section>)}</div>;
}
