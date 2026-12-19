import { useState } from "react";
import { addDays, format } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight, Copy, Download, Mail, MessageCircle, Plus, Repeat, Send, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Empty, Field, FormDialog, Loading, PageHeader, SimpleSelect } from "@/components/common";
import { StatusBadge } from "@/components/StatusBadge";
import { TimeInput } from "@/components/TimeInput";
import { api, downloadAuthed } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi, useEmployees, useRun } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { DAY_SHORT, fmtDate, fmtHours, fmtTime, isoDate, shiftMinutes, weekDays, weekStart } from "@/lib/format";
import { gmailLink, googleCalendarLink, whatsappLink } from "@/lib/share";
import type { Shift, Swap } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Draft { id?: number; employeeId: string; shiftDate: string; startTime: string; endTime: string; jobTitle: string; note: string }
interface Plan { staff: number[]; days: number[]; startTime: string; endTime: string; jobTitle: string }

export default function Schedule() {
  const { t, tr, locale } = useI18n();
  const { me, hotel, perms } = useAuth();
  const { list: allStaff, name, byId } = useEmployees();
  const [start, setStart] = useState(weekStart(new Date()));
  const [tab, setTab] = useState("grid");
  const [dept, setDept] = useState("");
  const days = weekDays(start);
  const from = isoDate(days[0]);
  const to = isoDate(days[6]);
  const { data, isLoading } = useApi<Shift[]>(["shifts", from], `/shifts?from=${from}&to=${to}`);
  const swaps = useApi<Swap[]>(["swaps"], "/shift-swaps");
  const run = useRun("shifts", "swaps", "dashboard");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [mine, setMine] = useState<Shift | null>(null);
  const [swapTo, setSwapTo] = useState("");
  const [swapNote, setSwapNote] = useState("");

  const shifts = data ?? [];
  const staff = allStaff.filter((e) => e.status !== "INACTIVE" && (!dept || e.department === dept));
  const depts = Array.from(new Set(allStaff.map((e) => e.department).filter(Boolean))) as string[];
  const drafts = shifts.filter((s) => s.status === "DRAFT").length;
  const openShifts = shifts.filter((s) => s.employeeId === null);
  const pending = (swaps.data ?? []).filter((s) => s.status === "PENDING");
  const dayLabel = (d: Date) => DAY_SHORT[locale][d.getDay()];

  const rows = staff.filter((e) => perms.editSchedule || e.id === me?.id || shifts.some((s) => s.employeeId === e.id));
  const hours = (id: number) => shifts.filter((s) => s.employeeId === id).reduce((a, s) => a + shiftMinutes(s.startTime, s.endTime), 0);

  const openNew = (employeeId: number | null, date: Date) =>
    perms.editSchedule && setDraft({ employeeId: employeeId ? String(employeeId) : "", shiftDate: isoDate(date), startTime: "08:00", endTime: "16:00", jobTitle: "", note: "" });
  const clickShift = (s: Shift) => {
    if (perms.editSchedule) setDraft({ id: s.id, employeeId: s.employeeId ? String(s.employeeId) : "", shiftDate: s.shiftDate, startTime: fmtTime(s.startTime), endTime: fmtTime(s.endTime), jobTitle: s.jobTitle ?? "", note: s.note ?? "" });
    else if (s.employeeId === me?.id) { setMine(s); setSwapTo(""); setSwapNote(""); }
  };

  const save = async () => {
    if (!draft) return;
    const body = { ...draft, employeeId: draft.employeeId ? Number(draft.employeeId) : null };
    const ok = draft.id ? await run(() => api(`/shifts/${draft.id}`, { method: "PUT", body })) : await run(() => api("/shifts", { body }));
    if (ok !== undefined) setDraft(null);
  };

  const savePlan = async () => {
    if (!plan) return;
    if (!plan.staff.length || !plan.days.length) return void toast.error(tr("Выберите сотрудников и дни", "Choose employees and days", "Кызматкерлерди жана күндөрдү тандаңыз"));
    const rowsToCreate = plan.staff.flatMap((id) => plan.days.map((d) => ({ employeeId: id, shiftDate: isoDate(days[d]), startTime: plan.startTime, endTime: plan.endTime, jobTitle: plan.jobTitle || byId.get(id)?.jobTitle || "", note: "" })));
    const res = await run(() => api<{ created: number; skipped: number }>("/shifts/bulk", { body: rowsToCreate }));
    if (res) {
      toast.success(tr(`Создано смен: ${res.created}, пропущено из-за конфликтов: ${res.skipped}`, `Shifts created: ${res.created}, skipped because of conflicts: ${res.skipped}`, `Түзүлгөн сменалар: ${res.created}, кагылышуулар себептүү өткөрүлгөн: ${res.skipped}`));
      setPlan(null);
    }
  };

  const copyWeek = async () => {
    const res = await run(() => api<{ created: number; skipped: number }>(`/shifts/copy?fromStart=${from}&toStart=${isoDate(addDays(start, 7))}`, { method: "POST" }));
    if (res) { toast.success(tr(`Скопировано в черновики следующей недели: ${res.created}`, `Copied to next week as drafts: ${res.created}`, `Кийинки жумага долбоор катары көчүрүлдү: ${res.created}`)); setStart(addDays(start, 7)); }
  };

  const myWeek = shifts.filter((s) => s.employeeId === me?.id && s.status === "PUBLISHED");
  const weekText = [`H-Work · ${hotel?.name}`, `${me?.firstName} ${me?.lastName}: ${fmtDate(from)} – ${fmtDate(to)}`, ...myWeek.map((s) => `${dayLabel(new Date(s.shiftDate + "T00:00:00"))} ${fmtDate(s.shiftDate)}  ${fmtTime(s.startTime)}–${fmtTime(s.endTime)}`)].join("\n");
  const calLink = (s: Shift) => googleCalendarLink(`H-Work: ${s.jobTitle || tr("Смена", "Shift", "Смена")}`, s.shiftDate, fmtTime(s.startTime), fmtTime(s.endTime), hotel?.name ?? "", hotel?.address ?? "");

  const swapShift = (id: number) => shifts.find((s) => s.id === id);

  return (
    <>
      <PageHeader
        title={t("nav.schedule")}
        description={`${format(days[0], "dd.MM")} – ${format(days[6], "dd.MM.yyyy")} · ${tr("Черновиков", "Drafts", "Долбоорлор")}: ${drafts}`}
        actions={
          <>
            <div className="flex items-center rounded-lg border bg-card">
              <Button variant="ghost" size="icon" aria-label="Previous week" onClick={() => setStart(addDays(start, -7))}><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="ghost" size="sm" onClick={() => setStart(weekStart(new Date()))}>{t("common.today")}</Button>
              <Button variant="ghost" size="icon" aria-label="Next week" onClick={() => setStart(addDays(start, 7))}><ChevronRight className="h-4 w-4" /></Button>
            </div>
            {perms.editSchedule && (
              <>
                <Button variant="outline" onClick={copyWeek}><Copy className="mr-1.5 h-4 w-4" />{tr("Копировать неделю", "Copy week", "Жуманы көчүрүү")}</Button>
                <Button variant="outline" disabled={!drafts} onClick={() => run(() => api(`/shifts/publish?from=${from}&to=${to}`, { method: "POST" }), tr("График опубликован", "Schedule published", "График жарыяланды"))}>
                  <Send className="mr-1.5 h-4 w-4" />{tr("Опубликовать", "Publish", "Жарыялоо")} ({drafts})
                </Button>
                <Button onClick={() => openNew(null, new Date())}><Plus className="mr-1.5 h-4 w-4" />{tr("Смена", "Add shift", "Смена")}</Button>
                <Button onClick={() => setPlan({ staff: [], days: [0, 1, 2, 3, 4], startTime: "08:00", endTime: "16:00", jobTitle: "" })}><Wand2 className="mr-1.5 h-4 w-4" />{tr("Планировать неделю", "Plan week", "Жуманы пландоо")}</Button>
              </>
            )}
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="grid">{tr("Сетка недели", "Weekly grid", "Жумалык торчо")}</TabsTrigger>
            <TabsTrigger value="open">{tr("Открытые", "Open", "Ачык")} ({openShifts.length})</TabsTrigger>
            <TabsTrigger value="swaps">{tr("Обмены", "Swaps", "Алмашуулар")} ({pending.length})</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-48"><SimpleSelect allowEmpty placeholder={tr("Все отделы", "All departments", "Бардык бөлүмдөр")} value={dept} onChange={setDept} options={depts.map((d) => ({ value: d, label: d }))} /></div>
          <Button variant="outline" size="sm" onClick={() => downloadAuthed(`/shifts/ics?from=${from}&to=${isoDate(addDays(start, 27))}`, "h-work-shifts.ics")}><Download className="mr-1.5 h-4 w-4" />.ics</Button>
          <Button asChild variant="outline" size="sm"><a href={whatsappLink(weekText, me?.phone)} target="_blank" rel="noreferrer"><MessageCircle className="mr-1.5 h-4 w-4 text-[#25D366]" />WhatsApp</a></Button>
          <Button asChild variant="outline" size="sm"><a href={gmailLink(me?.email ?? "", `H-Work ${fmtDate(from)}`, weekText)} target="_blank" rel="noreferrer"><Mail className="mr-1.5 h-4 w-4 text-[#EA4335]" />Gmail</a></Button>
        </div>
      </div>

      {isLoading ? <Loading /> : tab === "grid" ? (
        <div className="surface-card overflow-x-auto">
          <table className="w-full min-w-[60rem] border-collapse text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="w-52 border-b border-r p-3 text-left font-semibold">{tr("Сотрудник", "Staff", "Кызматкер")}</th>
                {days.map((d) => (
                  <th key={d.toISOString()} className={cn("border-b border-r p-3 text-left font-semibold", isoDate(d) === isoDate(new Date()) && "bg-secondary text-primary")}>
                    {dayLabel(d)}, {format(d, "d.MM")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="border-b border-r p-3 align-top">
                    <div className="font-semibold">{r.firstName} {r.lastName}</div>
                    <div className="text-xs text-muted-foreground">{r.jobTitle}</div>
                    <div className="tabular-nums-clean mt-1 text-xs text-muted-foreground">{fmtHours(hours(r.id))} {tr("ч", "h", "с")}</div>
                  </td>
                  {days.map((d) => {
                    const cell = shifts.filter((s) => s.employeeId === r.id && s.shiftDate === isoDate(d));
                    return (
                      <td key={d.toISOString()} className="h-20 border-b border-r p-1.5 align-top">
                        {cell.map((s) => (
                          <button key={s.id} type="button" onClick={() => clickShift(s)} className={cn("mb-1 block w-full rounded-md border-l-4 px-2 py-1.5 text-left text-xs",
                            s.status === "DRAFT" ? "border-status-warning bg-status-warning-bg text-status-warning" : "border-primary bg-status-info-bg text-status-info")}>
                            <div className="tabular-nums-clean font-semibold">{fmtTime(s.startTime)}–{fmtTime(s.endTime)}</div>
                            <div className="opacity-80">{s.status === "DRAFT" ? tr("Черновик", "Draft", "Долбоор") : s.jobTitle}</div>
                          </button>
                        ))}
                        {perms.editSchedule && cell.length === 0 && (
                          <button type="button" aria-label="Add" onClick={() => openNew(r.id, d)} className="flex h-full min-h-12 w-full items-center justify-center rounded-md text-muted-foreground/50 hover:bg-muted hover:text-foreground"><Plus className="h-4 w-4" /></button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === "open" ? (
        openShifts.length === 0 ? <Empty text={tr("Открытых смен на этой неделе нет.", "No open shifts this week.", "Бул жумада ачык сменалар жок.")} /> : (
          <div className="space-y-3">
            {openShifts.map((s) => (
              <div key={s.id} className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
                <div><div className="font-semibold">{fmtDate(s.shiftDate)} · <span className="tabular-nums-clean">{fmtTime(s.startTime)}–{fmtTime(s.endTime)}</span></div><div className="text-sm text-muted-foreground">{s.jobTitle || tr("Открытая смена", "Open shift", "Ачык смена")} <StatusBadge status={s.status} /></div></div>
                <div className="flex gap-2">
                  {s.status === "PUBLISHED" && <Button onClick={() => run(() => api(`/shifts/${s.id}/claim`, { method: "POST" }), tr("Смена ваша", "The shift is yours", "Смена сизде"))}>{tr("Взять смену", "Claim shift", "Сменаны алуу")}</Button>}
                  {perms.editSchedule && <Button variant="outline" onClick={() => clickShift(s)}>{tr("Назначить", "Assign", "Дайындоо")}</Button>}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        (swaps.data ?? []).length === 0 ? <Empty text={tr("Запросов на обмен нет.", "No swap requests.", "Алмашуу суроолору жок.")} /> : (
          <div className="space-y-3">
            {(swaps.data ?? []).map((w) => {
              const sh = swapShift(w.shiftId);
              return (
                <div key={w.id} className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="text-sm">
                    <div className="font-semibold">{name(w.requesterId)} → {w.targetEmployeeId ? name(w.targetEmployeeId) : tr("в открытые смены", "to open shifts", "ачык сменаларга")} <StatusBadge status={w.status} /></div>
                    <div className="text-muted-foreground">{sh ? `${fmtDate(sh.shiftDate)} ${fmtTime(sh.startTime)}–${fmtTime(sh.endTime)}` : ""} {w.note && `· ${w.note}`}</div>
                  </div>
                  <div className="flex gap-2">
                    {perms.editSchedule && w.status === "PENDING" && (
                      <>
                        <Button size="sm" onClick={() => run(() => api(`/shift-swaps/${w.id}/decision`, { body: { approve: true } }), tr("Обмен одобрен, график обновлён", "Swap approved and schedule updated", "Алмашуу макулдашылды"))}>{t("common.approve")}</Button>
                        <Button size="sm" variant="outline" onClick={() => run(() => api(`/shift-swaps/${w.id}/decision`, { body: { approve: false } }), tr("Обмен отклонён", "Swap rejected", "Алмашуу четке кагылды"))}>{t("common.reject")}</Button>
                      </>
                    )}
                    {w.requesterId === me?.id && w.status === "PENDING" && <Button size="sm" variant="ghost" onClick={() => run(() => api(`/shift-swaps/${w.id}`, { method: "DELETE" }))}>{t("common.cancel")}</Button>}
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* manager: create / edit one shift */}
      <FormDialog open={draft !== null} onOpenChange={(o) => !o && setDraft(null)} onSubmit={save}
        title={draft?.id ? tr("Изменить смену", "Edit shift", "Сменаны өзгөртүү") : tr("Создать смену", "Create shift", "Смена түзүү")}
        extraActions={draft?.id ? (
          <Button type="button" variant="ghost" className="text-destructive" onClick={async () => { await run(() => api(`/shifts/${draft.id}`, { method: "DELETE" })); setDraft(null); }}>
            <Trash2 className="mr-1.5 h-4 w-4" />{t("common.delete")}
          </Button>
        ) : undefined}>
        {draft && (
          <>
            <Field label={tr("Сотрудник", "Staff", "Кызматкер")}>
              <SimpleSelect allowEmpty placeholder={tr("Открытая смена (без сотрудника)", "Open shift (unassigned)", "Ачык смена (кызматкерсиз)")} value={draft.employeeId} onChange={(v) => setDraft({ ...draft, employeeId: v })}
                options={allStaff.filter((e) => e.status !== "INACTIVE").map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName}` }))} />
            </Field>
            <div className="grid grid-cols-3 gap-3">
              <Field label={tr("Дата", "Date", "Күнү")}><Input type="date" value={draft.shiftDate} onChange={(e) => setDraft({ ...draft, shiftDate: e.target.value })} /></Field>
              <Field label={tr("Начало (24 ч)", "Start (24h)", "Башталышы (24 с)")}><TimeInput value={draft.startTime} onChange={(v) => setDraft({ ...draft, startTime: v })} /></Field>
              <Field label={tr("Конец (24 ч)", "End (24h)", "Аякташы (24 с)")}><TimeInput value={draft.endTime} onChange={(v) => setDraft({ ...draft, endTime: v })} /></Field>
            </div>
            <p className="text-xs text-muted-foreground">{tr("Если конец раньше начала (например 22:00–06:00), смена переходит на следующий день.", "If the end is earlier than the start (e.g. 22:00–06:00) the shift runs into the next day.", "Аякташы башталышынан эрте болсо (мисалы 22:00–06:00), смена эртеси күнгө өтөт.")}</p>
            <Field label={tr("Должность", "Position", "Кызматы")}><Input value={draft.jobTitle} onChange={(e) => setDraft({ ...draft, jobTitle: e.target.value })} placeholder={tr("Горничная", "Housekeeper", "Тазалоочу")} /></Field>
            <Field label={tr("Комментарий к смене", "Shift note", "Смена боюнча комментарий")}><Input value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></Field>
          </>
        )}
      </FormDialog>

      {/* manager: plan a whole week */}
      <FormDialog open={plan !== null} onOpenChange={(o) => !o && setPlan(null)} onSubmit={savePlan} submitLabel={tr("Создать черновики", "Create drafts", "Долбоорлорду түзүү")}
        title={tr("Планирование недели", "Plan the week", "Жуманы пландоо")}>
        {plan && (
          <>
            <Field label={`${tr("Сотрудники", "Employees", "Кызматкерлер")} (${plan.staff.length})`}>
              <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border p-2">
                {staff.map((e) => (
                  <label key={e.id} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={plan.staff.includes(e.id)} onCheckedChange={(v) => setPlan({ ...plan, staff: v === true ? [...plan.staff, e.id] : plan.staff.filter((x) => x !== e.id) })} />
                    {e.firstName} {e.lastName}<span className="text-xs text-muted-foreground">{e.jobTitle}</span>
                  </label>
                ))}
              </div>
            </Field>
            <Field label={tr("Дни недели", "Days", "Апта күндөрү")}>
              <div className="flex flex-wrap gap-1.5">
                {days.map((d, i) => (
                  <Button key={i} type="button" size="sm" variant={plan.days.includes(i) ? "default" : "outline"} onClick={() => setPlan({ ...plan, days: plan.days.includes(i) ? plan.days.filter((x) => x !== i) : [...plan.days, i] })}>{dayLabel(d)}</Button>
                ))}
                <Button type="button" size="sm" variant="ghost" onClick={() => setPlan({ ...plan, days: [0, 1, 2, 3, 4] })}>{tr("Пн–Пт", "Mon–Fri", "Дүй–Жум")}</Button>
                <Button type="button" size="sm" variant="ghost" onClick={() => setPlan({ ...plan, days: [0, 1, 2, 3, 4, 5, 6] })}>{tr("7 дней", "7 days", "7 күн")}</Button>
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={tr("Начало (24 ч)", "Start (24h)", "Башталышы (24 с)")}><TimeInput value={plan.startTime} onChange={(v) => setPlan({ ...plan, startTime: v })} /></Field>
              <Field label={tr("Конец (24 ч)", "End (24h)", "Аякташы (24 с)")}><TimeInput value={plan.endTime} onChange={(v) => setPlan({ ...plan, endTime: v })} /></Field>
            </div>
            <Field label={tr("Должность (необязательно)", "Position (optional)", "Кызматы (милдеттүү эмес)")}><Input value={plan.jobTitle} onChange={(e) => setPlan({ ...plan, jobTitle: e.target.value })} /></Field>
            <p className="text-xs text-muted-foreground">{tr("Смены создаются как черновики. Конфликты (пересечение, отпуск) пропускаются.", "Shifts are created as drafts. Conflicts (overlaps, approved leave) are skipped.", "Сменалар долбоор катары түзүлөт. Кагылышуулар (кесилишүү, өргүү) өткөрүлөт.")}</p>
          </>
        )}
      </FormDialog>

      {/* employee: own shift actions */}
      <FormDialog open={mine !== null} onOpenChange={(o) => !o && setMine(null)} hideCancel submitLabel={tr("Запросить обмен", "Request swap", "Алмашууну суроо")}
        title={mine ? `${fmtDate(mine.shiftDate)} · ${fmtTime(mine.startTime)}–${fmtTime(mine.endTime)}` : ""}
        onSubmit={async () => { if (mine && (await run(() => api("/shift-swaps", { body: { shiftId: mine.id, targetEmployeeId: swapTo ? Number(swapTo) : null, note: swapNote } }), tr("Запрос отправлен менеджеру", "Request sent to the manager", "Суроо менеджерге жөнөтүлдү"))) !== undefined) setMine(null); }}>
        {mine && (
          <>
            <Button asChild variant="outline"><a href={calLink(mine)} target="_blank" rel="noreferrer"><CalendarDays className="mr-1.5 h-4 w-4" />{tr("Добавить в Google Календарь", "Add to Google Calendar", "Google Календарга кошуу")}</a></Button>
            <div className="flex items-center gap-2 text-sm font-semibold"><Repeat className="h-4 w-4 text-primary" />{tr("Обменять смену", "Swap this shift", "Сменаны алмаштыруу")}</div>
            <Field label={tr("С кем", "With", "Ким менен")}>
              <SimpleSelect allowEmpty placeholder={tr("Вернуть в открытые смены", "Return to open shifts", "Ачык сменаларга кайтаруу")} value={swapTo} onChange={setSwapTo}
                options={allStaff.filter((e) => e.id !== me?.id && e.status !== "INACTIVE").map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName}` }))} />
            </Field>
            <Field label={tr("Комментарий", "Note", "Комментарий")}><Input value={swapNote} onChange={(e) => setSwapNote(e.target.value)} /></Field>
          </>
        )}
      </FormDialog>
    </>
  );
}
