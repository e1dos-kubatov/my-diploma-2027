import { useEffect, useState } from "react";
import { addDays } from "date-fns";
import { Coffee, Download, LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty, Loading, PageHeader } from "@/components/common";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi, useEmployees, useRun } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { downloadCsv, fmtDateTime, fmtHours, isoDate, weekStart, workedMinutes } from "@/lib/format";
import type { TimeEntry } from "@/lib/types";

export default function Timeclock() {
  const { t, tr } = useI18n();
  const { perms } = useAuth();
  const { name } = useEmployees();
  const [start] = useState(weekStart(new Date()));
  const from = isoDate(start);
  const to = isoDate(addDays(start, 6));
  const current = useApi<TimeEntry | null>(["time-current"], "/time/current");
  const entries = useApi<TimeEntry[]>(["time", from], `/time?from=${from}&to=${to}`);
  const run = useRun("time", "time-current", "dashboard");
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(id); }, []);

  const cur = current.data ?? null;
  const onBreak = Boolean(cur?.breakStartedAt);
  const since = cur ? Math.max(0, Math.round((now - new Date(cur.clockIn).getTime()) / 60000)) : 0;
  const act = (path: string, msg?: string) => run(() => api(path, { method: "POST" }), msg);
  const list = entries.data ?? [];
  const total = list.reduce((sum, e) => sum + workedMinutes(e), 0);

  return (
    <>
      <PageHeader title={t("nav.timeclock")}
        description={tr("Отметки прихода и ухода, перерывы, табель и выгрузка для бухгалтерии.", "Clock in/out, breaks, timesheet approval and CSV export for accounting.", "Келүү-кетүү белгилери, тыныгуу, табель жана бухгалтерия үчүн экспорт.")}
        actions={<Button variant="outline" onClick={() => downloadCsv(`timesheet-${from}.csv`, [[tr("Сотрудник", "Employee", "Кызматкер"), tr("Приход", "Clock in", "Келүү"), tr("Уход", "Clock out", "Кетүү"), tr("Перерыв, мин", "Break, min", "Тыныгуу, мүн"), tr("Часы", "Hours", "Саат"), tr("Статус", "Status", "Абалы")],
          ...list.map((e) => [name(e.employeeId), fmtDateTime(e.clockIn), fmtDateTime(e.clockOut), e.breakMinutes, fmtHours(workedMinutes(e)), e.status])])}>
          <Download className="mr-1.5 h-4 w-4" />{t("common.exportCsv")}</Button>} />

      <div className="surface-card mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <div className="text-sm text-muted-foreground">{cur ? (onBreak ? tr("Перерыв", "On break", "Тыныгууда") : t("common.onShift")) : tr("Вы сейчас не на смене", "Not clocked in", "Азыр сменада эмессиз")}</div>
          {cur && <div className="tabular-nums-clean mt-1 text-3xl font-bold">{fmtHours(since)}</div>}
        </div>
        <div className="flex flex-wrap gap-2">
          {!cur && <Button size="lg" onClick={() => act("/time/clock-in", tr("Смена начата!", "Clocked in!", "Смена башталды!"))}><LogIn className="mr-2 h-4 w-4" />{t("common.clockIn")}</Button>}
          {cur && !onBreak && <Button size="lg" variant="outline" onClick={() => act("/time/break/start", tr("Перерыв начат", "Break started", "Тыныгуу башталды"))}><Coffee className="mr-2 h-4 w-4" />{t("common.startBreak")}</Button>}
          {cur && onBreak && <Button size="lg" variant="outline" onClick={() => act("/time/break/end", tr("Перерыв завершён", "Break ended", "Тыныгуу бүттү"))}><Coffee className="mr-2 h-4 w-4" />{t("common.endBreak")}</Button>}
          {cur && <Button size="lg" variant="destructive" onClick={() => act("/time/clock-out", tr("Смена завершена!", "Clocked out!", "Смена аяктады!"))}><LogOut className="mr-2 h-4 w-4" />{t("common.clockOut")}</Button>}
        </div>
      </div>

      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-semibold">{tr("Отметки времени", "Time entries", "Убакыт белгилери")} · {t("common.week").toLowerCase()}</h2>
        <span className="tabular-nums-clean text-sm text-muted-foreground">{tr("Итого", "Net worked", "Жалпы")}: {fmtHours(total)}</span>
      </div>
      {entries.isLoading ? <Loading /> : list.length === 0 ? <Empty /> : (
        <div className="surface-card overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              {perms.approveTimesheets && <TableHead>{tr("Сотрудник", "Employee", "Кызматкер")}</TableHead>}
              <TableHead>{tr("Приход", "Clock in", "Келүү")}</TableHead><TableHead>{tr("Уход", "Clock out", "Кетүү")}</TableHead>
              <TableHead>{tr("Перерыв", "Break", "Тыныгуу")}</TableHead><TableHead>{tr("Итого", "Net worked", "Жалпы")}</TableHead><TableHead>{tr("Статус", "Status", "Абалы")}</TableHead><TableHead />
            </TableRow></TableHeader>
            <TableBody>
              {list.map((e) => (
                <TableRow key={e.id}>
                  {perms.approveTimesheets && <TableCell className="font-medium">{name(e.employeeId)}</TableCell>}
                  <TableCell>{fmtDateTime(e.clockIn)}</TableCell><TableCell>{fmtDateTime(e.clockOut)}</TableCell>
                  <TableCell>{e.breakMinutes} {tr("мин", "min", "мүн")}</TableCell>
                  <TableCell className="tabular-nums-clean">{e.clockOut ? fmtHours(workedMinutes(e)) : "—"}</TableCell>
                  <TableCell><StatusBadge status={e.clockOut ? e.status : "IN_PROGRESS"} /></TableCell>
                  <TableCell className="text-right">
                    {perms.approveTimesheets && e.status === "SUBMITTED" && <Button size="sm" variant="outline" onClick={() => act(`/time/${e.id}/approve`, tr("Утверждено", "Approved", "Макулдашылды"))}>{t("common.approve")}</Button>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
