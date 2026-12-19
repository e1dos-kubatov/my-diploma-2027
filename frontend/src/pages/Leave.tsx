import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty, Field, FormDialog, Loading, PageHeader, SimpleSelect } from "@/components/common";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi, useEmployees, useRun } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { fmtDate, isoDate } from "@/lib/format";
import type { Leave as LeaveT } from "@/lib/types";

export default function Leave() {
  const { t, tr } = useI18n();
  const { me, perms } = useAuth();
  const { name } = useEmployees();
  const { data, isLoading } = useApi<LeaveT[]>(["leave"], "/leave");
  const run = useRun("leave", "dashboard");
  const today = isoDate(new Date());
  const [f, setF] = useState<{ leaveType: string; startDate: string; endDate: string; reason: string } | null>(null);
  const types: [string, string, string, string][] = [
    ["VACATION", "Отпуск", "Vacation", "Өргүү"], ["SICK", "Больничный", "Sick leave", "Ооруканада"],
    ["UNPAID", "За свой счёт", "Unpaid leave", "Эсепсиз өргүү"], ["OTHER", "Другое", "Other", "Башка"],
  ];
  const typeLabel = (v: string) => { const x = types.find((y) => y[0] === v); return x ? tr(x[1], x[2], x[3]) : v; };

  return (
    <>
      <PageHeader title={t("nav.leave")} description={tr("Заявки на отпуск и отсутствие. Согласует менеджер; в согласованные дни смены назначить нельзя.", "Leave and absence requests, approved by a manager. Shifts cannot be assigned on approved leave days.", "Өргүү жана жок болуу арыздары. Менеджер макулдайт; макулдашылган күндөрү смена дайындалбайт.")}
        actions={<Button onClick={() => setF({ leaveType: "VACATION", startDate: today, endDate: today, reason: "" })}><Plus className="mr-1.5 h-4 w-4" />{tr("Подать заявку", "Request leave", "Өргүү суроо")}</Button>} />
      {isLoading ? <Loading /> : (data ?? []).length === 0 ? <Empty /> : (
        <div className="surface-card overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>{tr("Сотрудник", "Employee", "Кызматкер")}</TableHead><TableHead>{tr("Тип", "Type", "Түрү")}</TableHead><TableHead>{tr("Период", "Period", "Мезгил")}</TableHead><TableHead>{tr("Комментарий", "Comment", "Комментарий")}</TableHead><TableHead>{tr("Статус", "Status", "Абалы")}</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {(data ?? []).map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="font-medium">{name(l.employeeId)}</TableCell>
                  <TableCell>{typeLabel(l.leaveType)}</TableCell>
                  <TableCell className="tabular-nums-clean">{fmtDate(l.startDate)} – {fmtDate(l.endDate)}</TableCell>
                  <TableCell className="max-w-48 truncate text-muted-foreground">{l.reason}</TableCell>
                  <TableCell><StatusBadge status={l.status} /></TableCell>
                  <TableCell className="space-x-2 whitespace-nowrap text-right">
                    {perms.approveLeave && l.status === "PENDING" && (
                      <>
                        <Button size="sm" onClick={() => run(() => api(`/leave/${l.id}/decision`, { body: { approve: true } }))}>{t("common.approve")}</Button>
                        <Button size="sm" variant="outline" onClick={() => run(() => api(`/leave/${l.id}/decision`, { body: { approve: false } }))}>{t("common.reject")}</Button>
                      </>
                    )}
                    {l.employeeId === me?.id && l.status === "PENDING" && (
                      <Button size="icon" variant="ghost" aria-label="Cancel" onClick={() => run(() => api(`/leave/${l.id}`, { method: "DELETE" }))}><X className="h-4 w-4" /></Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <FormDialog open={f !== null} onOpenChange={(o) => !o && setF(null)} title={tr("Заявка на отпуск / отсутствие", "Request leave", "Өргүү өтүнмөсү")}
        onSubmit={async () => { if (f && (await run(() => api("/leave", { body: f }), tr("Заявка на отсутствие отправлена", "Leave request submitted", "Өргүү өтүнмөсү жөнөтүлдү"))) !== undefined) setF(null); }}>
        {f && (
          <>
            <Field label={tr("Тип отсутствия", "Leave type", "Түрү")}><SimpleSelect value={f.leaveType} onChange={(v) => setF({ ...f, leaveType: v })} options={types.map((x) => ({ value: x[0], label: tr(x[1], x[2], x[3]) }))} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={tr("С даты", "From", "Башталышы")}><Input type="date" value={f.startDate} onChange={(e) => setF({ ...f, startDate: e.target.value })} /></Field>
              <Field label={tr("По дату", "To", "Аягы")}><Input type="date" value={f.endDate} onChange={(e) => setF({ ...f, endDate: e.target.value })} /></Field>
            </div>
            <Field label={tr("Комментарий", "Comment", "Комментарий")}><Input value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} /></Field>
          </>
        )}
      </FormDialog>
    </>
  );
}
