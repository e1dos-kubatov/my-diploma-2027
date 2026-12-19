import { useEffect, useState } from "react";
import { KeyRound, Mail, MessageCircle, Pencil, Plus, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { CredentialsCard } from "@/components/CredentialsCard";
import { Empty, Field, FormDialog, Loading, PageHeader, SimpleSelect } from "@/components/common";
import { StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi, useEmployees, useRun } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { gmailLink, randomPassword, whatsappLink } from "@/lib/share";
import type { Employee, Role } from "@/lib/types";

const ROLES: Role[] = ["OWNER", "ADMIN", "HOUSEKEEPING_MANAGER", "SHIFT_MANAGER", "EMPLOYEE"];
const blank = { email: "", password: "", firstName: "", lastName: "", phone: "", role: "EMPLOYEE" as Role, jobTitle: "", department: "", status: "ACTIVE", sendEmail: false };
interface Cred { name: string; email: string; phone?: string | null; password: string; emailSent: boolean }

export default function Employees() {
  const { t, tr, locale } = useI18n();
  const { me, perms } = useAuth();
  const { list, isLoading } = useEmployees();
  const config = useApi<{ emailEnabled: boolean }>(["auth-config"], "/auth/config");
  const run = useRun("employees");
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const [editing, setEditing] = useState<Employee | "new" | null>(null);
  const [f, setF] = useState(blank);
  const [cred, setCred] = useState<Cred | null>(null);
  const isOwner = me?.role === "OWNER";
  const emailOn = Boolean(config.data?.emailEnabled);

  useEffect(() => { if (editing === "new") setF((x) => (x.password ? x : { ...x, password: randomPassword() })); }, [editing]);

  const open = (e: Employee | "new") => {
    setEditing(e);
    setF(e === "new" ? { ...blank, password: randomPassword() } : { ...blank, ...e, phone: e.phone ?? "", jobTitle: e.jobTitle ?? "", department: e.department ?? "", password: "" });
  };

  const save = async () => {
    if (editing === "new") {
      const res = await run(() => api<{ employee: Employee; emailSent: boolean }>("/employees", { body: { ...f, locale } }));
      if (res) {
        setEditing(null);
        setCred({ name: `${f.firstName} ${f.lastName}`, email: f.email.trim().toLowerCase(), phone: f.phone, password: f.password, emailSent: res.emailSent });
      }
    } else if (editing) {
      const ok = await run(() => api(`/employees/${editing.id}`, { method: "PUT", body: f }), tr("Сохранено", "Saved", "Сакталды"));
      if (ok) setEditing(null);
    }
  };

  const reset = async (e: Employee, sendEmail: boolean) => {
    const res = await run(() => api<{ password: string; emailSent: boolean }>(`/employees/${e.id}/reset-password`, { body: { sendEmail } }));
    if (res) { setEditing(null); setCred({ name: `${e.firstName} ${e.lastName}`, email: e.email, phone: e.phone, password: res.password, emailSent: res.emailSent }); }
  };

  const depts = Array.from(new Set(list.map((e) => e.department).filter(Boolean))) as string[];
  const rows = list.filter((e) => (!dept || e.department === dept) && `${e.firstName} ${e.lastName} ${e.email} ${e.jobTitle ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <PageHeader
        title={t("nav.employees")}
        description={tr("Безопасный справочник команды. Аккаунты создаёт только владелец или смен-менеджер: вы задаёте email и пароль и передаёте их сотруднику.", "A safe team directory. Only the owner or a shift manager creates accounts: you set the e-mail and password and hand them to the employee.", "Командачыктын коопсуз тизмеси. Аккаунтту ээси же смена менеджери гана түзөт: email жана сырсөз коюп, кызматкерге берет.")}
        actions={perms.manageEmployees && <Button onClick={() => open("new")}><Plus className="mr-1.5 h-4 w-4" />{tr("Добавить сотрудника", "Add staff account", "Кызматкер кошуу")}</Button>}
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <Input className="max-w-sm" placeholder={t("common.search")} value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="w-52"><SimpleSelect allowEmpty placeholder={tr("Все отделы", "All departments", "Бардык бөлүмдөр")} value={dept} onChange={setDept} options={depts.map((d) => ({ value: d, label: d }))} /></div>
      </div>
      {isLoading ? <Loading /> : rows.length === 0 ? <Empty /> : (
        <div className="surface-card overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tr("Сотрудник", "Employee", "Кызматкер")}</TableHead><TableHead>{tr("Должность", "Position", "Кызматы")}</TableHead>
                <TableHead>{tr("Роль", "Role", "Ролу")}</TableHead><TableHead>{tr("Контакты", "Contacts", "Байланыш")}</TableHead>
                <TableHead>{tr("Статус", "Status", "Абалы")}</TableHead><TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.firstName} {e.lastName}{e.mustChangePassword && <span className="ml-2 rounded bg-status-warning-bg px-1.5 py-0.5 text-[10px] font-semibold text-status-warning">{tr("не входил", "not signed in yet", "али кире элек")}</span>}</TableCell>
                  <TableCell>{e.jobTitle ?? "—"}<div className="text-xs text-muted-foreground">{e.department}</div></TableCell>
                  <TableCell>{t(`role.${e.role.toLowerCase()}`)}</TableCell>
                  <TableCell>
                    <div className="text-sm">{e.email}</div><div className="text-xs text-muted-foreground">{e.phone}</div>
                  </TableCell>
                  <TableCell><StatusBadge status={e.status} /></TableCell>
                  <TableCell className="whitespace-nowrap text-right">
                    <Button asChild size="icon" variant="ghost" aria-label="WhatsApp" title="WhatsApp"><a href={whatsappLink("", e.phone)} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4 text-[#25D366]" /></a></Button>
                    <Button asChild size="icon" variant="ghost" aria-label="Gmail" title="Gmail"><a href={gmailLink(e.email, "", "")} target="_blank" rel="noreferrer"><Mail className="h-4 w-4 text-[#EA4335]" /></a></Button>
                    {perms.manageEmployees && (isOwner || e.role === "EMPLOYEE") && <Button size="icon" variant="ghost" aria-label="Edit" onClick={() => open(e)}><Pencil className="h-4 w-4" /></Button>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <FormDialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)} onSubmit={save}
        title={editing === "new" ? tr("Аккаунт нового сотрудника", "New staff account", "Жаңы кызматкердин аккаунту") : tr("Редактирование сотрудника", "Edit employee", "Кызматкерди түзөтүү")}
        extraActions={editing && editing !== "new" ? (
          <Button type="button" variant="outline" onClick={() => reset(editing, emailOn)}><KeyRound className="mr-1.5 h-4 w-4" />{tr("Новый пароль", "New password", "Жаңы сырсөз")}</Button>
        ) : undefined}>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("auth.firstName")}><Input value={f.firstName} onChange={set("firstName")} placeholder="Айгуль" /></Field>
          <Field label={t("auth.lastName")}><Input value={f.lastName} onChange={set("lastName")} placeholder="Касымова" /></Field>
        </div>
        <Field label={tr("Email (логин сотрудника)", "E-mail (the employee's login)", "Email (кызматкердин логини)")}><Input type="email" value={f.email} onChange={set("email")} disabled={editing !== "new"} placeholder="aigul@hotel.kg" /></Field>
        {editing === "new" && (
          <Field label={tr("Временный пароль", "Temporary password", "Убактылуу сырсөз")}>
            <div className="flex gap-2">
              <Input value={f.password} onChange={set("password")} className="font-mono" />
              <Button type="button" variant="outline" onClick={() => setF({ ...f, password: randomPassword() })}><Wand2 className="mr-1.5 h-4 w-4" />{tr("Сгенерировать", "Generate", "Түзүү")}</Button>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{tr("Минимум 8 символов. Сотрудник сменит его при первом входе.", "At least 8 characters. The employee changes it at first sign-in.", "Кеминде 8 белги. Кызматкер аны биринчи кирүүдө өзгөртөт.")}</p>
          </Field>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label={tr("Должность", "Position", "Кызматы")}><Input value={f.jobTitle} onChange={set("jobTitle")} placeholder={tr("Горничная", "Housekeeper", "Тазалоочу")} /></Field>
          <Field label={tr("Отдел", "Department", "Бөлүм")}><Input value={f.department} onChange={set("department")} placeholder={tr("Уборка", "Housekeeping", "Тазалоо")} /></Field>
          <Field label={tr("Телефон / WhatsApp", "Phone / WhatsApp", "Телефон / WhatsApp")}><Input value={f.phone} onChange={set("phone")} placeholder="+996 555 123 456" /></Field>
          <Field label={tr("Статус", "Status", "Абалы")}>
            <SimpleSelect value={f.status} onChange={(v) => setF({ ...f, status: v })} options={["ACTIVE", "ON_LEAVE", "INACTIVE"].map((s) => ({ value: s, label: t(`status.${s}`) }))} />
          </Field>
        </div>
        <Field label={tr("Роль", "Role", "Ролу")}>
          <SimpleSelect value={f.role} onChange={(v) => setF({ ...f, role: v as Role })}
            options={(isOwner ? ROLES : (["EMPLOYEE"] as Role[])).map((r) => ({ value: r, label: t(`role.${r.toLowerCase()}`) }))} />
        </Field>
        {editing === "new" && (
          <label className={`flex items-start gap-2 text-sm ${emailOn ? "" : "opacity-60"}`}>
            <Checkbox checked={f.sendEmail && emailOn} disabled={!emailOn} onCheckedChange={(v) => setF({ ...f, sendEmail: v === true })} className="mt-0.5" />
            <span>
              {tr("Отправить доступ на почту сотрудника", "E-mail the access details to the employee", "Кирүү маалыматын кызматкердин почтасына жөнөтүү")}
              {!emailOn && <span className="block text-xs text-muted-foreground">{tr("Почта не настроена на сервере (MAIL_*). Доступ можно отправить через WhatsApp или Gmail после сохранения.", "E-mail is not configured on the server (MAIL_*). After saving you can send access via WhatsApp or Gmail.", "Серверде почта орнотулган эмес (MAIL_*). Сактагандан кийин WhatsApp же Gmail аркылуу жөнөтө аласыз.")}</span>}
            </span>
          </label>
        )}
      </FormDialog>

      <FormDialog open={cred !== null} onOpenChange={(o) => !o && setCred(null)} onSubmit={() => setCred(null)} submitLabel="OK" hideCancel
        title={tr("Доступ для сотрудника готов", "Access is ready for the employee", "Кызматкер үчүн кирүү даяр")}>
        {cred && <CredentialsCard {...cred} />}
      </FormDialog>
    </>
  );
}
