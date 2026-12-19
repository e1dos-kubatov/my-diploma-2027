import { useRef, useState } from "react";
import { AlertTriangle, Camera, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Empty, Field, FormDialog, Loading, PageHeader, SimpleSelect } from "@/components/common";
import { PrivateTaskPhoto } from "@/components/PrivateTaskPhoto";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi, useEmployees, useRun } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { fmtDate, isoDate } from "@/lib/format";
import type { Room, Task } from "@/lib/types";

const FILTERS = ["", "OPEN", "IN_PROGRESS", "DONE", "VERIFIED"];

export default function Tasks() {
  const { t, tr } = useI18n();
  const { me, perms } = useAuth();
  const { list: staff, name } = useEmployees();
  const tasks = useApi<Task[]>(["tasks"], "/tasks");
  const rooms = useApi<Room[]>(["rooms"], "/rooms");
  const run = useRun("tasks", "dashboard");
  const [filter, setFilter] = useState("");
  const [mine, setMine] = useState(false);
  const [f, setF] = useState<{ id?: number; title: string; description: string; priority: string; assigneeId: string; roomId: string; dueDate: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoFor, setPhotoFor] = useState<number | null>(null);
  const today = isoDate(new Date());

  const list = (tasks.data ?? []).filter((x) => (!filter || x.status === filter) && (!mine || x.assigneeId === me?.id));
  const roomNo = (id?: number | null) => rooms.data?.find((r) => r.id === id)?.roomNumber;
  const overdue = (x: Task) => Boolean(x.dueDate && x.dueDate < today && !["DONE", "VERIFIED"].includes(x.status));
  const setStatus = (x: Task, status: string) => run(() => api(`/tasks/${x.id}/status`, { method: "PATCH", body: { status } }));
  const nextOf = (x: Task) => (x.status === "OPEN" ? "IN_PROGRESS" : x.status === "IN_PROGRESS" ? "DONE" : x.status === "DONE" && perms.manageTasks ? "VERIFIED" : null);
  const nextLabel = (s: string) => (s === "IN_PROGRESS" ? tr("В работу", "Start", "Баштоо") : s === "DONE" ? tr("Готово", "Done", "Даяр") : tr("Проверить", "Verify", "Текшерүү"));
  const canAct = (x: Task) => perms.manageTasks || x.assigneeId === me?.id;

  const upload = async (file: File) => {
    if (photoFor === null) return;
    if (file.size > 5 * 1024 * 1024) return void run(() => Promise.reject(new Error(tr("Файл превышает 5 МБ", "File must be under 5 MB", "Файл 5 МБдан ашпашы керек"))));
    const form = new FormData();
    form.append("file", file);
    await run(() => api(`/tasks/${photoFor}/photo`, { form }), tr("Фото загружено", "Photo uploaded", "Сүрөт жүктөлдү"));
    setPhotoFor(null);
  };

  const openNew = () => setF({ title: "", description: "", priority: "NORMAL", assigneeId: "", roomId: "", dueDate: "" });
  const openEdit = (x: Task) => setF({ id: x.id, title: x.title, description: x.description ?? "", priority: x.priority, assigneeId: x.assigneeId?.toString() ?? "", roomId: x.roomId?.toString() ?? "", dueDate: x.dueDate ?? "" });
  const filterLabel = (s: string) => (s === "" ? tr("Все", "All", "Баары") : s === "OPEN" ? tr("Новая", "New", "Жаңы") : t(`status.${s}`));

  return (
    <>
      <PageHeader title={t("nav.tasks")} description={tr("Задачи по номерам и отделам с приоритетом, сроками и фото. Фото хранятся приватно.", "Tasks by room and department with priority, deadlines and photos. Photos are stored privately.", "Бөлмөлөр жана бөлүмдөр боюнча тапшырмалар: артыкчылык, мөөнөт жана сүрөт менен. Сүрөттөр жеке сакталат.")}
        actions={perms.manageTasks && <Button onClick={openNew}><Plus className="mr-1.5 h-4 w-4" />{tr("Новая задача", "New task", "Жаңы тапшырма")}</Button>} />
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(file); e.target.value = ""; }} />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {FILTERS.map((s) => <Button key={s || "all"} size="sm" variant={filter === s ? "default" : "outline"} onClick={() => setFilter(s)}>{filterLabel(s)}</Button>)}
        <span className="mx-1 h-5 w-px bg-border" />
        <Button size="sm" variant={mine ? "default" : "outline"} onClick={() => setMine(!mine)}>{tr("Только мои", "Only mine", "Меники гана")}</Button>
      </div>
      {tasks.isLoading ? <Loading /> : list.length === 0 ? <Empty /> : (
        <div className="space-y-3">
          {list.map((x) => (
            <div key={x.id} className="surface-card flex flex-wrap items-center gap-4 p-4">
              {x.hasPhoto && <div className="w-24 shrink-0"><PrivateTaskPhoto taskId={x.id} className="h-16 w-24 rounded-md object-cover" /></div>}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button className="text-left font-semibold hover:text-primary disabled:hover:text-foreground" disabled={!perms.manageTasks} onClick={() => openEdit(x)}>{x.title}</button>
                  <StatusBadge status={x.priority} kind="priority" />
                  <StatusBadge status={x.status} />
                  {overdue(x) && <span className="inline-flex items-center gap-1 rounded-full bg-status-danger-bg px-2 py-0.5 text-xs font-medium text-status-danger"><AlertTriangle className="h-3 w-3" />{tr("Просрочено", "Overdue", "Кечикти")}</span>}
                </div>
                {x.description && <p className="mt-0.5 text-sm text-muted-foreground">{x.description}</p>}
                <div className="mt-1 text-xs text-muted-foreground">
                  {x.roomId ? `№ ${roomNo(x.roomId) ?? ""} · ` : ""}{x.assigneeId ? name(x.assigneeId) : tr("Не назначен", "Unassigned", "Дайындалган эмес")}{x.dueDate ? ` · ${fmtDate(x.dueDate)}` : ""}
                </div>
              </div>
              {canAct(x) && (
                <div className="flex items-center gap-1.5">
                  <Button size="icon" variant="ghost" aria-label="Photo" title={tr("Прикрепить фото", "Attach photo", "Сүрөт тиркөө")} onClick={() => { setPhotoFor(x.id); fileRef.current?.click(); }}><Camera className="h-4 w-4" /></Button>
                  {nextOf(x) && <Button size="sm" variant={x.status === "IN_PROGRESS" ? "default" : "outline"} onClick={() => setStatus(x, nextOf(x)!)}>{nextLabel(nextOf(x)!)}</Button>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <FormDialog open={f !== null} onOpenChange={(o) => !o && setF(null)} title={f?.id ? tr("Задача", "Task", "Тапшырма") : tr("Создать задачу", "Create task", "Тапшырма түзүү")}
        extraActions={f?.id ? <Button variant="ghost" className="text-destructive" onClick={async () => { await run(() => api(`/tasks/${f.id}`, { method: "DELETE" })); setF(null); }}><Trash2 className="mr-1.5 h-4 w-4" />{t("common.delete")}</Button> : undefined}
        onSubmit={async () => {
          if (!f) return;
          const body = { title: f.title, description: f.description, priority: f.priority, assigneeId: f.assigneeId ? Number(f.assigneeId) : null, roomId: f.roomId ? Number(f.roomId) : null, dueDate: f.dueDate || null };
          const ok = f.id ? await run(() => api(`/tasks/${f.id}`, { method: "PUT", body })) : await run(() => api("/tasks", { body }), tr("Задача создана", "Task created", "Тапшырма түзүлдү"));
          if (ok !== undefined) setF(null);
        }}>
        {f && (
          <>
            <Field label={tr("Название задачи *", "Task title *", "Аталышы *")}><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder={tr("Проверка кондиционера, №102", "Check AC unit, room 102", "Кондиционерди текшерүү, №102")} /></Field>
            <Field label={tr("Описание", "Description", "Сүрөттөмө")}><Textarea rows={3} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={tr("Приоритет", "Priority", "Артыкчылык")}><SimpleSelect value={f.priority} onChange={(v) => setF({ ...f, priority: v })} options={["LOW", "NORMAL", "HIGH", "URGENT"].map((p) => ({ value: p, label: t(`priority.${p}`) }))} /></Field>
              <Field label={tr("Срок", "Due date", "Мөөнөтү")}><Input type="date" value={f.dueDate} onChange={(e) => setF({ ...f, dueDate: e.target.value })} /></Field>
              <Field label={tr("Исполнитель", "Assignee", "Аткаруучу")}><SimpleSelect allowEmpty placeholder="—" value={f.assigneeId} onChange={(v) => setF({ ...f, assigneeId: v })} options={staff.filter((e) => e.status !== "INACTIVE").map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName}` }))} /></Field>
              <Field label={tr("Номер", "Room", "Бөлмө")}><SimpleSelect allowEmpty placeholder="—" value={f.roomId} onChange={(v) => setF({ ...f, roomId: v })} options={(rooms.data ?? []).map((r) => ({ value: r.id, label: r.roomNumber }))} /></Field>
            </div>
          </>
        )}
      </FormDialog>
    </>
  );
}
