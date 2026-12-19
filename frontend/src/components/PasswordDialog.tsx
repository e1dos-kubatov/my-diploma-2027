import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Field, FormDialog } from "@/components/common";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

/** Change password. When `forced` (first sign-in with the password given by the owner) it cannot be dismissed. */
export function PasswordDialog({ open, forced, onClose }: { open: boolean; forced?: boolean; onClose: () => void }) {
  const { tr } = useI18n();
  const { reload } = useAuth();
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");

  const save = async () => {
    if (next.length < 8) return void toast.error(tr("Пароль должен быть не короче 8 символов", "Password must be at least 8 characters", "Сырсөз кеминде 8 белги болушу керек"));
    if (next !== again) return void toast.error(tr("Пароли не совпадают", "Passwords do not match", "Сырсөздөр дал келбейт"));
    try {
      await api("/auth/change-password", { body: { currentPassword: cur, newPassword: next } });
      toast.success(tr("Пароль обновлён!", "Password updated!", "Сырсөз жаңыртылды!"));
      setCur(""); setNext(""); setAgain("");
      await reload();
      onClose();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <FormDialog open={open} onOpenChange={(o) => { if (!o && !forced) onClose(); }} hideCancel={forced} onSubmit={save}
      title={forced ? tr("Придумайте свой пароль", "Choose your own password", "Өз сырсөзүңүздү коюңуз") : tr("Сменить пароль", "Change password", "Сырсөздү өзгөртүү")}>
      {forced && (
        <p className="text-sm text-muted-foreground">
          {tr("Вы вошли с временным паролем, который выдал владелец отеля. Задайте личный пароль — его будете знать только вы.",
            "You signed in with a temporary password from the hotel owner. Set a personal password that only you will know.",
            "Сиз мейманкана ээси берген убактылуу сырсөз менен кирдиңиз. Өзүңүздүн жеке сырсөзүңүздү коюңуз.")}
        </p>
      )}
      <Field label={tr("Текущий пароль", "Current password", "Азыркы сырсөз")}><Input type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} /></Field>
      <Field label={tr("Новый пароль", "New password", "Жаңы сырсөз")}><Input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} /></Field>
      <Field label={tr("Повторите пароль", "Confirm password", "Сырсөздү кайталаңыз")}><Input type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} /></Field>
    </FormDialog>
  );
}
