import { useState } from "react";
import { addDays } from "date-fns";
import { LogOut, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty, Field, FormDialog, Loading, PageHeader, SimpleSelect } from "@/components/common";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi, useRun } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { fmtDate, isoDate } from "@/lib/format";
import type { Room, Stay } from "@/lib/types";

export default function Stays() {
  const { t, tr } = useI18n();
  const { perms } = useAuth();
  const { data, isLoading } = useApi<Stay[]>(["stays"], "/stays");
  const rooms = useApi<Room[]>(["rooms"], "/rooms");
  const run = useRun("stays", "rooms", "tasks", "dashboard");
  const [f, setF] = useState<{ roomId: string; guestName: string; checkIn: string; checkOut: string } | null>(null);
  const roomNo = (id: number) => rooms.data?.find((r) => r.id === id)?.roomNumber ?? id;
  const free = (rooms.data ?? []).filter((r) => !r.occupied && r.status !== "OUT_OF_ORDER");

  return (
    <>
      <PageHeader title={t("nav.stays")} description={tr("При выселении номер автоматически становится «грязным» и создаётся задача на уборку для горничной.", "On check-out the room turns dirty and a cleaning task is created for the housekeeper automatically.", "Конок чыкканда бөлмө автоматтык түрдө «кир» болуп, тазалоочуга тапшырма түзүлөт.")}
        actions={perms.manageStays && <Button onClick={() => setF({ roomId: "", guestName: "", checkIn: isoDate(new Date()), checkOut: isoDate(addDays(new Date(), 1)) })}><Plus className="mr-1.5 h-4 w-4" />{tr("Заселить гостя", "Check in a guest", "Коноктү жайгаштыруу")}</Button>} />
      {isLoading ? <Loading /> : (data ?? []).length === 0 ? <Empty /> : (
        <div className="surface-card overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>{tr("Номер", "Room", "Бөлмө")}</TableHead><TableHead>{tr("Гость", "Guest", "Конок")}</TableHead><TableHead>{tr("Заезд", "Check-in", "Келүү")}</TableHead><TableHead>{tr("Выезд", "Check-out", "Чыгуу")}</TableHead><TableHead>{tr("Статус", "Status", "Абалы")}</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>
              {(data ?? []).map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-semibold">№ {roomNo(s.roomId)}</TableCell>
                  <TableCell>{s.guestName}</TableCell>
                  <TableCell>{fmtDate(s.checkIn)}</TableCell><TableCell>{fmtDate(s.checkOut)}</TableCell>
                  <TableCell><StatusBadge status={s.status} /></TableCell>
                  <TableCell className="space-x-2 whitespace-nowrap text-right">
                    {perms.manageStays && s.status === "OPEN" && (
                      <>
                        <Button size="sm" onClick={() => run(() => api(`/stays/${s.id}/checkout`, { method: "POST" }), tr("Гость выселен — создана задача на уборку", "Checked out — cleaning task created", "Конок чыкты — тазалоо тапшырмасы түзүлдү"))}><LogOut className="mr-1.5 h-4 w-4" />{tr("Выселить", "Check out", "Чыгаруу")}</Button>
                        <Button size="sm" variant="ghost" onClick={() => run(() => api(`/stays/${s.id}/cancel`, { method: "POST" }))}>{t("common.cancel")}</Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <FormDialog open={f !== null} onOpenChange={(o) => !o && setF(null)} title={tr("Заселение гостя", "Guest check-in", "Коноктү жайгаштыруу")}
        onSubmit={async () => { if (f && (await run(() => api("/stays", { body: { ...f, roomId: Number(f.roomId) } }), tr("Гость заселён", "Guest checked in", "Конок жайгаштырылды"))) !== undefined) setF(null); }}>
        {f && (
          <>
            <Field label={tr("Свободный номер", "Vacant room", "Бош бөлмө")}><SimpleSelect value={f.roomId} onChange={(v) => setF({ ...f, roomId: v })} options={free.map((r) => ({ value: r.id, label: `№ ${r.roomNumber} · ${r.roomType ?? ""}` }))} /></Field>
            <Field label={tr("Имя гостя", "Guest name", "Коноктун аты")}><Input value={f.guestName} onChange={(e) => setF({ ...f, guestName: e.target.value })} placeholder="Daniel Smith" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={tr("Дата заезда", "Check-in date", "Келүү күнү")}><Input type="date" value={f.checkIn} onChange={(e) => setF({ ...f, checkIn: e.target.value })} /></Field>
              <Field label={tr("Дата выезда", "Check-out date", "Чыгуу күнү")}><Input type="date" value={f.checkOut} onChange={(e) => setF({ ...f, checkOut: e.target.value })} /></Field>
            </div>
          </>
        )}
      </FormDialog>
    </>
  );
}
