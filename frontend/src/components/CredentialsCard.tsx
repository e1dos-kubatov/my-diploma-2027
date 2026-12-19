import { Copy, Mail, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { gmailLink, whatsappLink } from "@/lib/share";

/** Shown once after the owner creates an account or resets a password: how to hand the access over. */
export function CredentialsCard({ name, email, phone, password, emailSent }: { name: string; email: string; phone?: string | null; password: string; emailSent?: boolean }) {
  const { tr } = useI18n();
  const { hotel } = useAuth();
  const url = window.location.origin;
  const text = tr(
    `Здравствуйте, ${name}! Для вас создан аккаунт H-Work (${hotel?.name}).\nСайт: ${url}\nEmail: ${email}\nПароль: ${password}\nПосле первого входа задайте свой пароль.`,
    `Hello ${name}! An H-Work account was created for you (${hotel?.name}).\nWebsite: ${url}\nE-mail: ${email}\nPassword: ${password}\nPlease set your own password after the first sign-in.`,
    `Саламатсызбы, ${name}! Сиз үчүн H-Work аккаунту түзүлдү (${hotel?.name}).\nСайт: ${url}\nEmail: ${email}\nСырсөз: ${password}\nБиринчи кирүүдөн кийин өз сырсөзүңүздү коюңуз.`,
  );
  const subject = tr("Ваш доступ в H-Work", "Your H-Work access", "H-Work кирүү маалыматыңыз");
  const copy = (v: string) => { void navigator.clipboard.writeText(v); toast.success(tr("Скопировано", "Copied", "Көчүрүлдү")); };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-muted/40 p-4">
        <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-sm">
          <dt className="text-muted-foreground">{tr("Сайт", "Website", "Сайт")}</dt><dd className="font-medium">{url}</dd>
          <dt className="text-muted-foreground">Email</dt><dd className="font-medium">{email}</dd>
          <dt className="text-muted-foreground">{tr("Пароль", "Password", "Сырсөз")}</dt><dd className="font-mono text-base font-bold tracking-wide">{password}</dd>
        </dl>
      </div>
      <p className="text-xs text-muted-foreground">
        {emailSent
          ? tr("Письмо с доступом отправлено на почту сотрудника.", "An e-mail with the access details was sent to the employee.", "Кирүү маалыматы менен кат кызматкердин почтасына жөнөтүлдү.")
          : tr("Пароль виден только сейчас — сохраните или отправьте его сотруднику. При первом входе система попросит сменить пароль.", "The password is shown only now — save it or send it to the employee. The system will ask them to change it at first sign-in.", "Сырсөз азыр гана көрүнөт — сактаңыз же кызматкерге жөнөтүңүз. Биринчи кирүүдө система аны өзгөртүүнү суранат.")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => copy(text)}><Copy className="mr-1.5 h-4 w-4" />{tr("Копировать", "Copy", "Көчүрүү")}</Button>
        <Button asChild variant="outline"><a href={whatsappLink(text, phone)} target="_blank" rel="noreferrer"><MessageCircle className="mr-1.5 h-4 w-4 text-[#25D366]" />WhatsApp</a></Button>
        <Button asChild variant="outline"><a href={gmailLink(email, subject, text)} target="_blank" rel="noreferrer"><Mail className="mr-1.5 h-4 w-4 text-[#EA4335]" />Gmail</a></Button>
      </div>
    </div>
  );
}
