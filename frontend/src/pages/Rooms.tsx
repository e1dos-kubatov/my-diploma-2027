import { useState } from "react";
import { Plus, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Empty, Field, FormDialog, Loading, PageHeader, SimpleSelect } from "@/components/common";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi, useEmployees, useRun } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import type { Review, Room } from "@/lib/types";

export default function Rooms() {
  const { t, tr } = useI18n();
  const { perms } = useAuth();
  const { list: staff, name } = useEmployees();
  const { data, isLoading } = useApi<Room[]>(["rooms"], "/rooms");
  const reviews = useApi<Review[]>(["reviews"], "/reviews", Boolean(perms.viewReviews));
  const run = useRun("rooms", "dashboard");
  const [floor, setFloor] = useState("");
  const [status, setStatus] = useState("");
  const [f, setF] = useState<{ id?: number; roomNumber: string; floor: string; roomType: string; assigneeId: string } | null>(null);

  const all = data ?? [];
  const floors = Array.from(new Set(all.map((r) => r.floor).filter((x) => x != null))).sort((a, b) => (a as number) - (b as number)) as number[];
  const rooms = all.filter((r) => (!floor || String(r.floor) === floor) && (!status || r.status === status));
  const rating = (no: string) => {
    const list = (reviews.data ?? []).filter((r) => r.roomNumber === no);
    return list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : null;
  };
  const setRoomStatus = (r: Room, s: string) => run(() => api(`/rooms/${r.id}/status`, { method: "PATCH", body: { status: s } }));

  return (
    <>
      <PageHeader title={tr("Номера и уборка", "Rooms & housekeeping", "Бөлмөлөр жана тазалоо")}
        description={tr("Доска готовности номеров, инспекция и отзывы гостей по каждому номеру.", "Room readiness board, inspections and guest ratings for every room.", "Бөлмөлөрдүн даярдык тактасы, текшерүү жана ар бир бөлмө боюнча конок пикирлери.")}
        actions={perms.manageRooms && <Button onClick={() => setF({ roomNumber: "", floor: "", roomType: "", assigneeId: "" })}><Plus className="mr-1.5 h-4 w-4" />{tr("Добавить номер", "Add room", "Бөлмө кошуу")}</Button>} />
      <div className="surface-card mb-5 flex flex-wrap gap-3 p-4">
        <div className="w-48"><SimpleSelect allowEmpty placeholder={tr("Все этажи", "All floors", "Бардык кабаттар")} value={floor} onChange={setFloor} options={floors.map((x) => ({ value: x, label: `${tr("Этаж", "Floor", "Кабат")} ${x}` }))} /></div>
        <div className="w-52"><SimpleSelect allowEmpty placeholder={tr("Все статусы", "All statuses", "Бардык абалдар")} value={status} onChange={setStatus} options={["DIRTY", "IN_PROGRESS", "CLEAN", "INSPECTED", "OUT_OF_ORDER"].map((s) => ({ value: s, label: t(`status.${s}`) }))} /></div>
      </div>
      {isLoading ? <Loading /> : rooms.length === 0 ? <Empty /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rooms.map((r) => {
            const avg = rating(r.roomNumber);
            return (
              <div key={r.id} className="surface-card flex flex-col gap-3 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <button className="text-lg font-bold hover:text-primary disabled:hover:text-foreground" disabled={!perms.manageRooms}
                      onClick={() => setF({ id: r.id, roomNumber: r.roomNumber, floor: r.floor?.toString() ?? "", roomType: r.roomType ?? "", assigneeId: r.assigneeId?.toString() ?? "" })}>
                      № {r.roomNumber}
                    </button>
                    <div className="text-xs text-muted-foreground">{r.roomType} · {tr("Этаж", "Floor", "Кабат")} {r.floor ?? "—"}</div>
                  </div>
                  {avg !== null && <span className="flex items-center gap-1 rounded-full bg-status-warning-bg px-2 py-0.5 text-xs font-semibold text-status-warning"><Star className="h-3 w-3 fill-current" />{avg.toFixed(1)}</span>}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={r.status} />
                  <StatusBadge status={r.occupied ? "OCCUPIED" : "VACANT"} />
                </div>
                {r.assigneeId && <div className="text-xs text-muted-foreground">{tr("Горничная", "Housekeeper", "Тазалоочу")}: {name(r.assigneeId)}</div>}
                <div className="mt-auto flex flex-wrap gap-1.5">
                  {r.status === "DIRTY" && <Button size="sm" variant="outline" onClick={() => setRoomStatus(r, "IN_PROGRESS")}>{tr("Начать уборку", "Start cleaning", "Тазалоону баштоо")}</Button>}
                  {r.status === "IN_PROGRESS" && <Button size="sm" onClick={() => setRoomStatus(r, "CLEAN")}>{tr("Убран", "Mark clean", "Таза")}</Button>}
                  {r.status === "CLEAN" && perms.inspectRooms && <Button size="sm" onClick={() => setRoomStatus(r, "INSPECTED")}>{tr("Проверен", "Inspect OK", "Текшерилди")}</Button>}
                  {(r.status === "CLEAN" || r.status === "INSPECTED") && !r.occupied && <Button size="sm" variant="outline" onClick={() => setRoomStatus(r, "DIRTY")}>{tr("Вернуть", "Return", "Кайтаруу")}</Button>}
                  {perms.inspectRooms && r.status !== "OUT_OF_ORDER" && <Button size="sm" variant="ghost" onClick={() => setRoomStatus(r, "OUT_OF_ORDER")}>{t("status.OUT_OF_ORDER")}</Button>}
                  {perms.inspectRooms && r.status === "OUT_OF_ORDER" && <Button size="sm" variant="outline" onClick={() => setRoomStatus(r, "DIRTY")}>{tr("Вернуть в работу", "Return to service", "Ишке кайтаруу")}</Button>}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <FormDialog open={f !== null} onOpenChange={(o) => !o && setF(null)} title={f?.id ? tr("Номер", "Room", "Бөлмө") : tr("Новый номер", "Add room", "Жаңы бөлмө")}
        extraActions={f?.id ? <Button variant="ghost" className="text-destructive" onClick={async () => { await run(() => api(`/rooms/${f.id}`, { method: "DELETE" })); setF(null); }}><Trash2 className="mr-1.5 h-4 w-4" />{t("common.delete")}</Button> : undefined}
        onSubmit={async () => {
          if (!f) return;
          const body = { roomNumber: f.roomNumber, floor: f.floor ? Number(f.floor) : null, roomType: f.roomType, assigneeId: f.assigneeId ? Number(f.assigneeId) : null };
          const ok = f.id ? await run(() => api(`/rooms/${f.id}`, { method: "PUT", body })) : await run(() => api("/rooms", { body }), tr("Номер добавлен", "Room added", "Бөлмө кошулду"));
          if (ok !== undefined) setF(null);
        }}>
        {f && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label={tr("Номер *", "Number *", "Номери *")}><Input value={f.roomNumber} onChange={(e) => setF({ ...f, roomNumber: e.target.value })} placeholder="101" /></Field>
              <Field label={tr("Этаж", "Floor", "Кабат")}><Input type="number" value={f.floor} onChange={(e) => setF({ ...f, floor: e.target.value })} /></Field>
            </div>
            <Field label={tr("Тип", "Type", "Түрү")}><Input value={f.roomType} onChange={(e) => setF({ ...f, roomType: e.target.value })} placeholder="Standard, Deluxe, Suite…" /></Field>
            <Field label={tr("Ответственная горничная", "Assigned housekeeper", "Жооптуу тазалоочу")}>
              <SimpleSelect allowEmpty placeholder="—" value={f.assigneeId} onChange={(v) => setF({ ...f, assigneeId: v })} options={staff.map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName}` }))} />
            </Field>
          </>
        )}
      </FormDialog>
    </>
  );
}
