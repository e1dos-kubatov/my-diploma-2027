import { Link } from "react-router-dom";
import { ArrowRight, BedDouble, CalendarOff, Check, CheckSquare, Circle, Clock, Star, Users, Wrench } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loading, PageHeader, StatCard } from "@/components/common";
import { StatusBadge } from "@/components/StatusBadge";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { fmtDate, fmtTime } from "@/lib/format";
import type { Shift } from "@/lib/types";

interface Dash {
  activeStaff: number; employeesTotal: number; publishedShifts: number; reviewsTotal: number; onShiftNow: number;
  openTasks: number; myOpenTasks: number; roomsTotal: number; roomsOccupied: number; roomsByStatus: Record<string, number>;
  openMaintenance: number; pendingLeave: number; averageRating?: number; myUpcomingShifts: Shift[];
}

export default function Dashboard() {
  const { t, tr } = useI18n();
  const { me, perms } = useAuth();
  const { data: d, isLoading } = useApi<Dash>(["dashboard"], "/dashboard");
  if (isLoading || !d) return <Loading />;

  const checklist = [
    { done: d.roomsTotal > 0, to: "/rooms", label: tr("Номера созданы", "Rooms are set up", "Бөлмөлөр түзүлдү"), hint: tr("Проверьте типы номеров и назначьте горничных", "Check room types and assign housekeepers", "Бөлмө түрлөрүн текшерип, тазалоочуларды дайындаңыз") },
    { done: d.employeesTotal > 1, to: "/employees", label: tr("Добавьте сотрудников", "Add your employees", "Кызматкерлерди кошуңуз"), hint: tr("Задайте email и пароль и отправьте доступ в WhatsApp или Gmail", "Set an e-mail and password and send access via WhatsApp or Gmail", "Email жана сырсөз коюп, кирүүнү WhatsApp же Gmail аркылуу жөнөтүңүз") },
    { done: d.publishedShifts > 0, to: "/schedule", label: tr("Опубликуйте первый график", "Publish the first schedule", "Биринчи графикти жарыялаңыз"), hint: tr("«Планировать неделю» создаст смены за минуту", "“Plan week” creates the shifts in a minute", "«Жуманы пландоо» сменаларды бир мүнөттө түзөт") },
    { done: d.reviewsTotal > 0, to: "/settings", label: tr("Получите первый отзыв гостя", "Get the first guest review", "Коноктон биринчи пикир алыңыз"), hint: tr("Распечатайте QR-код отзывов и поставьте на ресепшн", "Print the review QR code and put it at the front desk", "Пикир QR-кодун басып чыгарып, ресепшнге коюңыз") },
  ];
  const doneCount = checklist.filter((c) => c.done).length;

  return (
    <>
      <PageHeader title={`${tr("Добро пожаловать", "Welcome back", "Кош келиңиз")}, ${me?.firstName}`}
        description={tr("Короткий обзор того, что происходит в отеле сегодня.", "A quick overview of what is happening at the hotel today.", "Бүгүн мейманканада эмне болуп жатканынын кыскача баяны.")} />

      {perms.manageSettings && doneCount < checklist.length && (
        <Card className="mb-6 border-primary/30">
          <CardHeader><CardTitle className="flex items-center justify-between text-base">
            <span>{tr("Первые шаги", "Getting started", "Биринчи кадамдар")}</span>
            <span className="text-sm font-normal text-muted-foreground">{doneCount}/{checklist.length}</span>
          </CardTitle></CardHeader>
          <CardContent>
            <div className="mb-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${(doneCount / checklist.length) * 100}%` }} /></div>
            <ul className="grid gap-2 md:grid-cols-2">
              {checklist.map((c) => (
                <li key={c.label}>
                  <Link to={c.to} className="flex items-start gap-3 rounded-lg border p-3 hover:bg-muted/50">
                    {c.done ? <Check className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-status-success text-white p-0.5" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />}
                    <span className="flex-1"><span className={`block text-sm font-medium ${c.done ? "text-muted-foreground line-through" : ""}`}>{c.label}</span><span className="text-xs text-muted-foreground">{c.hint}</span></span>
                    {!c.done && <ArrowRight className="mt-1 h-4 w-4 text-muted-foreground" />}
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={tr("На смене сейчас", "On shift now", "Азыр сменада")} value={d.onShiftNow} icon={Clock} hint={`${d.activeStaff} ${tr("активных сотрудников", "active staff", "активдүү кызматкер")}`} />
        <StatCard label={tr("Открытые задачи", "Open tasks", "Ачык тапшырмалар")} value={d.openTasks} icon={CheckSquare} hint={`${tr("Мои", "Mine", "Меники")}: ${d.myOpenTasks}`} />
        <StatCard label={tr("Номера заняты", "Rooms occupied", "Бөлмөлөр бош эмес")} value={`${d.roomsOccupied}/${d.roomsTotal}`} icon={BedDouble} />
        <StatCard label={tr("Техзаявки", "Maintenance", "Техникалык арыздар")} value={d.openMaintenance} icon={Wrench} hint={tr("в работе", "active tickets", "иште")} />
        {perms.approveLeave && <StatCard label={tr("Ожидают одобрения", "Pending approvals", "Күтүүдөгү өтүнмөлөр")} value={d.pendingLeave} icon={CalendarOff} hint={tr("отпуска", "leave", "өргүү")} />}
        {perms.viewReviews && <StatCard label={tr("Средняя оценка", "Guest rating", "Конок баасы")} value={d.averageRating ? d.averageRating.toFixed(1) : "—"} icon={Star} />}
        <StatCard label={t("nav.employees")} value={d.employeesTotal} icon={Users} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Clock className="h-4 w-4 text-primary" />{tr("Мои ближайшие смены", "My upcoming shifts", "Менин жакынкы сменаларым")}</CardTitle></CardHeader>
          <CardContent>
            {d.myUpcomingShifts.length === 0 && <p className="text-sm text-muted-foreground">{tr("Опубликованных смен пока нет.", "No published shifts yet.", "Жарыяланган сменалар азырынча жок.")}</p>}
            <ul className="divide-y">
              {d.myUpcomingShifts.map((s) => (
                <li key={s.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="font-medium">{fmtDate(s.shiftDate)}</span>
                  <span className="tabular-nums-clean text-muted-foreground">{fmtTime(s.startTime)} – {fmtTime(s.endTime)}</span>
                </li>
              ))}
            </ul>
            <Link to="/schedule" className="mt-3 inline-block text-sm text-primary hover:underline">{t("nav.schedule")} →</Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">{tr("Состояние номеров", "Room status", "Бөлмөлөрдүн абалы")}</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {Object.entries(d.roomsByStatus).map(([status, count]) => (
                <div key={status} className="flex items-center gap-2 rounded-lg border px-3 py-2"><StatusBadge status={status} /><span className="tabular-nums-clean text-lg font-semibold">{count}</span></div>
              ))}
            </div>
            <Link to="/rooms" className="mt-3 inline-block text-sm text-primary hover:underline">{tr("Номера и уборка", "Rooms & housekeeping", "Бөлмөлөр жана тазалоо")} →</Link>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
