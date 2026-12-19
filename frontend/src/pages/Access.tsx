import { Check, KeyRound, LockKeyhole, ShieldCheck, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loading, PageHeader } from "@/components/common";
import { useAuth } from "@/lib/auth";
import { useApi, useEmployees } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { fmtDateTime } from "@/lib/format";
import type { AuditEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function Access() {
  const { t, tr } = useI18n();
  const { me, perms } = useAuth();
  const { name } = useEmployees();
  const audit = useApi<AuditEntry[]>(["audit"], "/audit", Boolean(perms.viewAudit));
  const active = me?.role.toLowerCase() ?? "employee";

  const roles: { key: string; purpose: string; can: string[]; cannot: string[] }[] = [
    { key: "owner", purpose: tr("Полное управление отелем и безопасностью", "Full hotel administration and security", "Мейманкананы жана коопсуздукту толук башкаруу"),
      can: [tr("Все разделы, отчёты и журнал действий", "Every section, report and audit log", "Бардык бөлүмдөр, отчёттор жана аракеттер журналы"), tr("Настройки отеля и создание аккаунтов сотрудников", "Hotel settings and creating employee accounts", "Мейманкана жөндөөлөрү жана кызматкер аккаунттарын түзүү"), tr("Сотрудники, роли, проживания и отзывы", "Staff, roles, guest stays and reviews", "Кызматкерлер, ролдор, жашоолор жана пикирлер")],
      cannot: [tr("Доступ к данным других отелей", "Access to other hotels' data", "Башка мейманканалардын маалыматына кирүү")] },
    { key: "admin", purpose: tr("Ресепшн, проживания и номера", "Front desk, guest stays and rooms", "Кабыл алуу, жашоолор жана бөлмөлөр"),
      can: [tr("Регистрация заездов и выездов", "Check guests in and out", "Конокторду каттоо жана чыгаруу"), tr("Добавление номеров и управление их статусами", "Add rooms and manage their status", "Бөлмөлөрдү кошуу жана статустарын башкаруу"), tr("Отчёты, задачи и назначение техзаявок", "Reports, tasks and maintenance assignment", "Отчёттор, тапшырмалар жана техзаявкаларды дайындоо")],
      cannot: [tr("Настройки отеля и журнал действий", "Hotel settings and audit logs", "Мейманкана жөндөөлөрү жана аракеттер журналы"), tr("Изменение ролей и графика смен", "Change staff roles or edit the schedule", "Ролдорду өзгөртүү жана смена графигин түзөтүү")] },
    { key: "shift_manager", purpose: tr("Графики, персонал и рабочее время", "Schedules, staff and working time", "Графиктер, кызматкерлер жана иш убактысы"),
      can: [tr("Недельное планирование смен по всем отделам", "Plan weekly shifts across all departments", "Бардык бөлүмдөргө жумалык сменаларды пландоо"), tr("Создание аккаунтов обычных сотрудников", "Create accounts for ordinary employees", "Жөнөкөй кызматкерлердин аккаунттарын түзүү"), tr("Одобрение обменов, отпусков и табелей", "Approve swaps, leave and timesheets", "Алмашууну, өргүүнү жана табелдерди макулдоо")],
      cannot: [tr("Проживания и персональные данные гостей", "Guest stays and personal guest details", "Жашоолор жана коноктордун жеке маалыматтары"), tr("Настройки отеля и журнал действий", "Hotel settings and audit logs", "Мейманкана жөндөөлөрү жана аракеттер журналы")] },
    { key: "housekeeping_manager", purpose: tr("Уборка, инспекции и смены своего отдела", "Cleaning, inspections and department shifts", "Тазалоо, текшерүүлөр жана бөлүмдүн сменалары"),
      can: [tr("Проверка убранных номеров и готовность к заезду", "Inspect cleaned rooms and confirm readiness", "Тазаланган бөлмөлөрдү текшерүү жана даярдыгын аныктоо"), tr("Планирование смен и одобрение отпусков", "Plan shifts and approve leave", "Сменаларды пландоо жана өргүүнү макулдоо"), tr("Назначение задач уборки и инспекции", "Assign cleaning and inspection tasks", "Тазалоо жана текшерүү тапшырмаларын дайындоо")],
      cannot: [tr("Проживания и персональные данные гостей", "Guest stays and personal guest details", "Жашоолор жана коноктордун жеке маалыматтары"), tr("Настройки отеля и управление всеми сотрудниками", "Hotel settings and hotel-wide staff management", "Мейманкана жөндөөлөрү жана бардык кызматкерлерди башкаруу")] },
    { key: "employee", purpose: tr("Личные смены, задачи и рабочее время", "Personal shifts, tasks and working time", "Жеке сменалар, тапшырмалар жана иш убактысы"),
      can: [tr("Опубликованные смены и свои отметки времени", "Published shifts and own time clock", "Жарыяланган сменалар жана өз убакыт эсеби"), tr("Запросы на отпуск и обмен сменами", "Request leave and shift swaps", "Өргүү жана смена алмашуу сурамдары"), tr("Задачи отеля; выполнение своих назначенных задач", "Hotel tasks; work on own assigned tasks", "Мейманкананын тапшырмалары; өзүнө дайындалгандарды аткаруу")],
      cannot: [tr("Проживания, отчёты и настройки отеля", "Guest stays, reports and hotel settings", "Жашоолор, отчёттор жана мейманкана жөндөөлөрү"), tr("Изменение чужих смен и одобрение табелей", "Edit others' shifts or approve timesheets", "Башкалардын сменаларын өзгөртүү жана табелдерди макулдоо")] },
  ];

  return (
    <>
      <PageHeader title={tr("Мои права", "My access & staff roles", "Менин укуктарым")}
        description={tr("Понятное описание прав каждой роли. Ваша текущая роль выделена.", "A clear description of what each role can do. Your current role is highlighted.", "Ар бир ролдун укуктарынын түшүнүктүү баяны. Сиздин ролуңуз белгиленген.")}
        actions={<span className="inline-flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground"><ShieldCheck className="h-4 w-4" />{tr("Ваша роль", "Your role", "Сиздин ролуңуз")}: {t(`role.${active}`)}</span>} />

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card><CardContent className="flex gap-4 p-5">
          <KeyRound className="h-8 w-8 shrink-0 rounded-lg bg-secondary p-1.5 text-primary" />
          <div><div className="font-semibold">{tr("Аутентификация — кто вы", "Authentication — who you are", "Аутентификация — сиз кимсиз")}</div>
            <p className="mt-1 text-sm text-muted-foreground">{tr("Владелец создаёт ваш аккаунт с email, паролем и ролью в отеле. Войдите с этими данными (или через Google с тем же email) и при первом входе задайте свой пароль.", "The owner creates your account with an e-mail, password and role in the hotel. Sign in with them (or with Google using the same e-mail) and set your own password on first sign-in.", "Ээси сиз үчүн email, сырсөз жана ролу бар аккаунт түзөт. Ошол маалымат менен (же ушул эле email менен Google аркылуу) кирип, биринчи кирүүдө өз сырсөзүңүздү коюңуз.")}</p></div>
        </CardContent></Card>
        <Card><CardContent className="flex gap-4 p-5">
          <LockKeyhole className="h-8 w-8 shrink-0 rounded-lg bg-status-success-bg p-1.5 text-status-success" />
          <div><div className="font-semibold">{tr("Авторизация — что вам доступно", "Authorization — what you can access", "Авторизация — сизге эмне жеткиликтүү")}</div>
            <p className="mt-1 text-sm text-muted-foreground">{tr("Роль определяет разделы и действия. Те же правила проверяются на сервере, а скрытые кнопки — не единственная защита.", "Your role controls sections and actions. The same rules are checked on the server, so hidden buttons are not the only protection.", "Ролуңуз бөлүмдөрдү жана аракеттерди аныктайт. Ушул эле эрежелер серверде текшерилет, жашырылган баскычтар жалгыз коргоо эмес.")}</p></div>
        </CardContent></Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {roles.map((r) => (
          <Card key={r.key} className={cn(r.key === active && "border-primary ring-1 ring-primary")}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                {t(`role.${r.key}`)}
                {r.key === active && <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">{tr("Это вы", "You", "Бул сиз")}</span>}
              </CardTitle>
              <p className="text-sm text-muted-foreground">{r.purpose}</p>
            </CardHeader>
            <CardContent className="grid gap-4 border-t pt-4 sm:grid-cols-2">
              <div><div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-status-success"><Check className="h-4 w-4" />{tr("Можно", "Can", "Болот")}</div>
                <ul className="space-y-2 text-sm">{r.can.map((x) => <li key={x} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-status-success" />{x}</li>)}</ul></div>
              <div><div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-status-danger"><X className="h-4 w-4" />{tr("Недоступно", "Cannot", "Болбойт")}</div>
                <ul className="space-y-2 text-sm text-muted-foreground">{r.cannot.map((x) => <li key={x} className="flex gap-2"><X className="mt-0.5 h-4 w-4 shrink-0 text-status-danger" />{x}</li>)}</ul></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {perms.viewAudit && (
        <Card className="mt-6">
          <CardHeader><CardTitle className="text-base">{tr("Журнал действий", "Audit log", "Аракеттер журналы")}</CardTitle></CardHeader>
          <CardContent>
            {audit.isLoading ? <Loading /> : (
              <div className="max-h-96 overflow-auto">
                <Table>
                  <TableHeader><TableRow><TableHead>{tr("Когда", "When", "Качан")}</TableHead><TableHead>{tr("Кто", "Who", "Ким")}</TableHead><TableHead>{tr("Действие", "Action", "Аракет")}</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {(audit.data ?? []).map((a) => (
                      <TableRow key={a.id}>
                        <TableCell className="whitespace-nowrap text-xs">{fmtDateTime(a.createdAt)}</TableCell>
                        <TableCell className="text-sm">{name(a.actorId)}</TableCell>
                        <TableCell className="text-sm">{a.action} · {a.entity}<div className="text-xs text-muted-foreground">{a.details}</div></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </>
  );
}
