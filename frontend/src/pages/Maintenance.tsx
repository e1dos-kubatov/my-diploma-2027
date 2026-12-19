import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Empty, Field, FormDialog, Loading, PageHeader, SimpleSelect } from "@/components/common";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi, useEmployees, useRun } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { fmtDateTime } from "@/lib/format";
import type { Maintenance as M, Room } from "@/lib/types";

export default function Maintenance() {
  const { t, tr } = useI18n();
  const { me, perms } = useAuth();
  const { list: staff, name } = useEmployees();
  const { data, isLoading } = useApi<M[]>(["maintenance"], "/maintenance");
  const rooms = useApi<Room[]>(["rooms"], "/rooms");
  const run = useRun("maintenance", "dashboard");
  const [f, setF] = useState<{ title: string; description: string; priority: string; roomId: string } | null>(null);
  const roomNo = (id?: number | null) => rooms.data?.find((r) => r.id === id)?.roomNumber;

  return (
    <>
      <PageHeader title={t("nav.maintenance")} description={tr("Сообщайте о поломках: техник получит уведомление и возьмёт заявку в работу.", "Report faults so the technician is notified and picks the request up.", "Бузулууларды билдириңиз: техник билдирме алып, арызды иштеп баштайт.")}
        actions={<Button onClick={() => setF({ title: "", description: "", priority: "NORMAL", roomId: "" })}><Plus className="mr-1.5 h-4 w-4" />{tr("Новая заявка", "New request", "Жаңы арыз")}</Button>} />
      {isLoading ? <Loading /> : (data ?? []).length === 0 ? <Empty /> : (
        <div className="space-y-3">
          {(data ?? []).map((m) => {
            const canEdit = perms.manageMaintenance || m.assigneeId === me?.id;
            return (
              <div key={m.id} className="surface-card flex flex-wrap items-start justify-between gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{m.title}</span><StatusBadge status={m.priority} kind="priority" /><StatusBadge status={m.status} /></div>
                  {m.description && <p className="mt-1 text-sm text-muted-foreground">{m.description}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {m.roomId ? `${tr("Номер", "Room", "Бөлмө")} ${roomNo(m.roomId) ?? ""} · ` : ""}{tr("Сообщил", "Reported by", "Билдирген")}: {name(m.reportedById)} · {fmtDateTime(m.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {perms.manageMaintenance && (
                    <div className="w-48">
                      <SimpleSelect allowEmpty placeholder={tr("Исполнитель", "Assignee", "Аткаруучу")} value={m.assigneeId ?? ""} onChange={(v) => v && run(() => api(`/maintenance/${m.id}`, { method: "PATCH", body: { assigneeId: Number(v) } }))}
                        options={staff.map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName}` }))} />
                    </div>
                  )}
                  {canEdit && (
                    <div className="w-40">
                      <SimpleSelect value={m.status} onChange={(v) => run(() => api(`/maintenance/${m.id}`, { method: "PATCH", body: { status: v } }))}
                        options={["NEW", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((s) => ({ value: s, label: t(`status.${s}`) }))} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <FormDialog open={f !== null} onOpenChange={(o) => !o && setF(null)} title={tr("Новая техзаявка", "New maintenance request", "Жаңы техникалык арыз")}
        onSubmit={async () => { if (f && (await run(() => api("/maintenance", { body: { ...f, roomId: f.roomId ? Number(f.roomId) : null } }), tr("Заявка создана", "Request created", "Арыз түзүлдү"))) !== undefined) setF(null); }}>
        {f && (
          <>
            <Field label={tr("Что случилось *", "Issue *", "Эмне болду *")}><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder={tr("Течёт кран в ванной", "Leaking tap in the bathroom", "Ваннадагы кран агып жатат")} /></Field>
            <Field label={tr("Подробности", "Details", "Чоо-жайы")}><Textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={tr("Приоритет", "Priority", "Артыкчылык")}><SimpleSelect value={f.priority} onChange={(v) => setF({ ...f, priority: v })} options={["LOW", "NORMAL", "HIGH", "URGENT"].map((p) => ({ value: p, label: t(`priority.${p}`) }))} /></Field>
              <Field label={tr("Номер", "Room", "Бөлмө")}><SimpleSelect allowEmpty placeholder="—" value={f.roomId} onChange={(v) => setF({ ...f, roomId: v })} options={(rooms.data ?? []).map((r) => ({ value: r.id, label: r.roomNumber }))} /></Field>
            </div>
          </>
        )}
      </FormDialog>
    </>
  );
}
