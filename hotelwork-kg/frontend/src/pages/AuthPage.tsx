import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/common";
import { PublicHeader } from "@/components/PublicHeader";
import { GoogleButton } from "@/components/GoogleButton";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export default function AuthPage() {
  const { t, tr } = useI18n();
  const { login, loginWithGoogle } = useAuth();
  const [params] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [googleId, setGoogleId] = useState("");

  useEffect(() => { if (params.get("demo")) { setEmail("owner@demo.kg"); setPassword("Demo12345!"); } }, [params]);
  useEffect(() => { api<{ googleClientId: string }>("/auth/config").then((c) => setGoogleId(c.googleClientId)).catch(() => undefined); }, []);

  const onGoogle = useCallback(async (credential: string) => {
    try { await loginWithGoogle(credential); } catch (err) { toast.error((err as Error).message); }
  }, [loginWithGoogle]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try { await login(email, password); } catch (err) { toast.error((err as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 lg:grid-cols-2">
        <div className="surface-card p-6 sm:p-8">
          <h1 className="text-2xl font-bold">{tr("Вход в H-Work", "Sign in to H-Work", "H-Workко кирүү")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{tr("Используйте email и пароль, которые выдал владелец отеля.", "Use the e-mail and password given to you by the hotel owner.", "Мейманкана ээси берген email жана сырсөздү колдонуңуз.")}</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field label={t("auth.email")}><Input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@hotel.kg" /></Field>
            <Field label={t("auth.password")}><Input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
            <Button type="submit" className="w-full" disabled={busy}>{t("auth.signIn")}</Button>
          </form>
          {googleId && (
            <>
              <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />{tr("или", "or", "же")}<span className="h-px flex-1 bg-border" /></div>
              <GoogleButton clientId={googleId} onCredential={onGoogle} />
              <p className="mt-2 text-center text-xs text-muted-foreground">{tr("Работает только с тем email, который добавил владелец.", "Works only with the e-mail the owner has added for you.", "Ээси кошкон email менен гана иштейт.")}</p>
            </>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border bg-card p-5">
            <div className="font-semibold">{tr("Вы сотрудник отеля?", "Are you a hotel employee?", "Сиз мейманкана кызматкеринисиз?")}</div>
            <p className="mt-1 text-sm text-muted-foreground">{tr("Сами зарегистрироваться нельзя. Попросите владельца или менеджера создать вам аккаунт — он передаст email и временный пароль. При первом входе вы зададите свой пароль.", "You cannot register yourself. Ask the owner or a manager to create your account — they will give you an e-mail and a temporary password. You will set your own password on first sign-in.", "Өзүңүз катталууга болбойт. Ээсинен же менеджерден аккаунт түзүп берүүнү сураныңыз — алар email жана убактылуу сырсөз берет. Биринчи кирүүдө өз сырсөзүңүздү коёсуз.")}</p>
          </div>
          <div className="rounded-xl border bg-card p-5">
            <div className="font-semibold">{tr("Вы владелец отеля?", "Are you a hotel owner?", "Сиз мейманкана ээсисизби?")}</div>
            <p className="mt-1 text-sm text-muted-foreground">{tr("Зарегистрируйте отель: укажете этажи и номера, а затем добавите команду.", "Register your hotel: set the floors and rooms, then add your team.", "Мейманкананы каттаңыз: кабаттарды жана бөлмөлөрдү көрсөтүп, андан соң команданы кошосуз.")}</p>
            <Button asChild className="mt-3" variant="outline"><Link to="/register">{tr("Зарегистрировать отель", "Register your hotel", "Мейманкананы каттоо")}</Link></Button>
          </div>
        </div>
      </div>
    </div>
  );
}
