import { useState } from "react";
import { CheckCheck, Mail, Megaphone, MessageCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Empty, Field, FormDialog, Loading, PageHeader, SimpleSelect } from "@/components/common";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApi, useEmployees, useRun } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { fmtDateTime } from "@/lib/format";
import { gmailLink, whatsappLink } from "@/lib/share";
import type { ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function Messages() {
  const { tr, t } = useI18n();
  const { me, perms } = useAuth();
  const { list: staff, name, byId } = useEmployees();
  const config = useApi<{ emailEnabled: boolean }>(["auth-config"], "/auth/config");
  const { data, isLoading } = useApi<ChatMessage[]>(["messages"], "/messages");
  const run = useRun("messages", "notifications");
  const [tab, setTab] = useState("messages");
  const [compose, setCompose] = useState<{ announce: boolean; to: string; body: string; email: boolean } | null>(null);
  const emailOn = Boolean(config.data?.emailEnabled);

  const all = data ?? [];
  const list = all.filter((m) => (tab === "announcements" ? !m.recipientId : Boolean(m.recipientId)));

  const send = async () => {
    if (!compose || !compose.body.trim()) return;
    const ok = await run(() => api("/messages", { body: { recipientId: compose.announce ? null : Number(compose.to), body: compose.body, sendEmail: compose.email && emailOn } }), tr("Отправлено", "Sent", "Жөнөтүлдү"));
    if (ok !== undefined) setCompose(null);
  };

  return (
    <>
      <PageHeader title={t("nav.messages")} description={tr("Личные обращения и объявления для всей команды.", "Direct messages and announcements for the whole team.", "Жеке кайрылуулар жана бүт команда үчүн кулактандыруулар.")}
        actions={<>
          <Button onClick={() => setCompose({ announce: false, to: "", body: "", email: false })}><Plus className="mr-1.5 h-4 w-4" />{tr("Написать", "Write", "Жазуу")}</Button>
          {perms.broadcast && <Button variant="outline" onClick={() => setCompose({ announce: true, to: "", body: "", email: false })}><Megaphone className="mr-1.5 h-4 w-4" />{tr("Объявление", "Announcement", "Кулактандыруу")}</Button>}
        </>} />
      <Tabs value={tab} onValueChange={setTab} className="mb-5">
        <TabsList><TabsTrigger value="messages">{tr("Сообщения", "Messages", "Билдирүүлөр")}</TabsTrigger><TabsTrigger value="announcements">{tr("Объявления", "Announcements", "Кулактандыруулар")}</TabsTrigger></TabsList>
      </Tabs>
      {isLoading ? <Loading /> : list.length === 0 ? <Empty /> : (
        <div className="space-y-3">
          {list.map((m) => {
            const sent = m.senderId === me?.id;
            const toMe = m.recipientId === me?.id;
            const other = byId.get(sent ? (m.recipientId ?? 0) : m.senderId);
            return (
              <div key={m.id} className={cn("surface-card p-4", toMe && !m.readAt && "border-primary/40 bg-secondary/40")}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm">
                    {m.recipientId ? <Mail className="h-4 w-4 text-primary" /> : <Megaphone className="h-4 w-4 text-primary" />}
                    <span className="font-semibold">{sent ? tr("Вы", "You", "Сиз") : name(m.senderId)}</span>
                    {m.recipientId && <span className="text-muted-foreground">→ {toMe ? tr("вам", "you", "сизге") : name(m.recipientId)}</span>}
                    {!m.recipientId && <span className="text-muted-foreground">· {tr("всей команде", "to everyone", "бардыгына")}</span>}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {fmtDateTime(m.createdAt)}
                    {sent && m.recipientId && m.readAt && <CheckCheck className="h-4 w-4 text-primary" aria-label="read" />}
                    {toMe && !m.readAt && <Button size="sm" variant="outline" onClick={() => run(() => api(`/messages/${m.id}/read`, { method: "POST" }))}><CheckCheck className="mr-1 h-3.5 w-3.5" />{tr("Прочитано", "Mark read", "Окулду")}</Button>}
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm">{m.body}</p>
                {other && !sent && m.recipientId && (
                  <div className="mt-2 flex gap-2">
                    <Button asChild size="sm" variant="ghost"><a href={whatsappLink("", other.phone)} target="_blank" rel="noreferrer"><MessageCircle className="mr-1 h-3.5 w-3.5 text-[#25D366]" />{tr("Ответить в WhatsApp", "Reply on WhatsApp", "WhatsApp'та жооп берүү")}</a></Button>
                    <Button asChild size="sm" variant="ghost"><a href={gmailLink(other.email, "Re: H-Work", "")} target="_blank" rel="noreferrer"><Mail className="mr-1 h-3.5 w-3.5 text-[#EA4335]" />{tr("Ответить в Gmail", "Reply in Gmail", "Gmail'де жооп берүү")}</a></Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <FormDialog open={compose !== null} onOpenChange={(o) => !o && setCompose(null)} onSubmit={send}
        title={compose?.announce ? tr("Объявление для всей команды", "Announcement to everyone", "Бардыгына кулактандыруу") : tr("Новое сообщение", "New message", "Жаңы билдирүү")}
        submitLabel={tr("Отправить", "Send", "Жөнөтүү")}>
        {compose && (
          <>
            {!compose.announce && (
              <Field label={tr("Кому", "To", "Кимге")}>
                <SimpleSelect value={compose.to} onChange={(v) => setCompose({ ...compose, to: v })} placeholder={tr("Выберите сотрудника", "Choose an employee", "Кызматкерди тандаңыз")}
                  options={staff.filter((e) => e.id !== me?.id && e.status !== "INACTIVE").map((e) => ({ value: e.id, label: `${e.firstName} ${e.lastName}` }))} />
              </Field>
            )}
            <Field label={tr("Сообщение", "Message", "Билдирүү")}><Textarea rows={4} value={compose.body} onChange={(e) => setCompose({ ...compose, body: e.target.value })} placeholder={tr("Завтра VIP-заезд: проверьте номера 101–103 до 13:30", "Tomorrow VIP arrival: inspect rooms 101–103 by 13:30", "Эртең VIP келет: 101–103 бөлмөлөрдү 13:30га чейин текшериңиз")} /></Field>
            <label className={cn("flex items-start gap-2 text-sm", !emailOn && "opacity-60")}>
              <Checkbox className="mt-0.5" disabled={!emailOn} checked={compose.email && emailOn} onCheckedChange={(v) => setCompose({ ...compose, email: v === true })} />
              <span>{tr("Дополнительно отправить на почту (Gmail/SMTP)", "Also send by e-mail (Gmail/SMTP)", "Почта аркылуу да жөнөтүү (Gmail/SMTP)")}{!emailOn && <span className="block text-xs text-muted-foreground">{tr("Почта не настроена на сервере.", "E-mail is not configured on the server.", "Серверде почта орнотулган эмес.")}</span>}</span>
            </label>
          </>
        )}
      </FormDialog>
    </>
  );
}
