import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Check, DoorOpen, Minus, Plus, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, SimpleSelect } from "@/components/common";
import { PublicHeader } from "@/components/PublicHeader";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Number.isFinite(n) ? n : lo));

export default function Register() {
  const { tr, locale } = useI18n();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);

  const [h, setH] = useState({ hotelName: "", propertyType: "hotel", city: "", address: "", phone: "" });
  const [floors, setFloors] = useState(3);
  const [defaultRooms, setDefaultRooms] = useState(6);
  const [perFloor, setPerFloor] = useState<number[]>([6, 6, 6]);
  const [o, setO] = useState({ firstName: "", lastName: "", email: "", password: "", confirm: "" });

  const types = [
    { value: "hotel", label: tr("Отель", "Hotel", "Мейманкана") },
    { value: "guesthouse", label: tr("Гостевой дом", "Guest house", "Конок үйү") },
    { value: "resort", label: tr("База отдыха / курорт", "Resort / retreat", "Эс алуу базасы / Курорт") },
    { value: "hostel", label: tr("Хостел", "Hostel", "Хостел") },
  ];

  const setFloorCount = (n: number) => {
    const count = clamp(n, 1, 30);
    setFloors(count);
    setPerFloor((prev) => Array.from({ length: count }, (_, i) => prev[i] ?? defaultRooms));
  };
  const applyAll = (n: number) => {
    const v = clamp(n, 0, 99);
    setDefaultRooms(v);
    setPerFloor(Array.from({ length: floors }, () => v));
  };
  const total = perFloor.reduce((a, b) => a + b, 0);

  const next = () => {
    if (step === 1 && h.hotelName.trim().length < 2) return void toast.error(tr("Введите название отеля", "Enter the hotel name", "Мейманкананын атын жазыңыз"));
    if (step === 2 && total < 1) return void toast.error(tr("Добавьте хотя бы один номер", "Add at least one room", "Кеминде бир бөлмө кошуңуз"));
    setStep(step + 1);
  };

  const submit = async () => {
    if (!o.firstName.trim() || !o.lastName.trim() || !o.email.trim()) return void toast.error(tr("Заполните имя, фамилию и email", "Fill in first name, last name and e-mail", "Аты-жөнүңүздү жана email жазыңыз"));
    if (o.password.length < 8) return void toast.error(tr("Пароль должен быть не короче 8 символов", "Password must be at least 8 characters", "Сырсөз кеминде 8 белги болушу керек"));
    if (o.password !== o.confirm) return void toast.error(tr("Пароли не совпадают", "Passwords do not match", "Сырсөздөр дал келбейт"));
    setBusy(true);
    try {
      await register({ ...h, firstName: o.firstName, lastName: o.lastName, email: o.email, password: o.password, roomsPerFloor: perFloor, locale });
      toast.success(tr("Отель создан! Теперь добавьте команду.", "Hotel created! Now add your team.", "Мейманкана түзүлдү! Эми команданы кошуңуз."));
      navigate("/dashboard");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const steps = [
    { n: 1, icon: Building2, label: tr("Отель", "Hotel", "Мейманкана") },
    { n: 2, icon: DoorOpen, label: tr("Этажи и номера", "Floors & rooms", "Кабаттар жана бөлмөлөр") },
    { n: 3, icon: UserRound, label: tr("Владелец", "Owner", "Ээси") },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-6">
          <div className="text-sm font-medium text-primary">{tr("Мастер настройки отеля", "Hotel setup wizard", "Мейманкананы жөндөө устасы")}</div>
          <h1 className="mt-1 text-2xl font-bold">{tr("Создайте рабочее пространство за минуту", "Create your workspace in a minute", "Иш мейкиндигин бир мүнөттө түзүңүз")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{tr("Регистрация только для владельцев. Сотрудников вы добавите сами и выдадите им email и пароль.", "Registration is for owners only. You will add employees yourself and give them an e-mail and password.", "Каттоо ээлери үчүн гана. Кызматкерлерди өзүңүз кошуп, email жана сырсөз бересиз.")}</p>
        </div>

        <ol className="mb-6 flex items-center gap-2">
          {steps.map((s, i) => (
            <li key={s.n} className="flex flex-1 items-center gap-2">
              <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold",
                step > s.n ? "border-primary bg-primary text-primary-foreground" : step === s.n ? "border-primary text-primary" : "text-muted-foreground")}>
                {step > s.n ? <Check className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
              </span>
              <span className={cn("hidden text-sm font-medium sm:inline", step === s.n ? "text-foreground" : "text-muted-foreground")}>{s.label}</span>
              {i < steps.length - 1 && <span className="h-px flex-1 bg-border" />}
            </li>
          ))}
        </ol>

        <div className="surface-card space-y-5 p-6">
          {step === 1 && (
            <>
              <Field label={tr("Название отеля *", "Hotel name *", "Мейманкананын аты *")}><Input value={h.hotelName} onChange={(e) => setH({ ...h, hotelName: e.target.value })} placeholder={tr("Например: Issyk-Kul Breeze", "For example: Issyk-Kul Breeze", "Мисалы: Issyk-Kul Breeze")} /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={tr("Тип объекта", "Property type", "Объекттин түрү")}><SimpleSelect value={h.propertyType} onChange={(v) => setH({ ...h, propertyType: v })} options={types} /></Field>
                <Field label={tr("Город", "City", "Шаар")}><Input value={h.city} onChange={(e) => setH({ ...h, city: e.target.value })} placeholder={tr("Бишкек", "Bishkek", "Бишкек")} /></Field>
              </div>
              <Field label={tr("Адрес", "Address", "Дареги")}><Input value={h.address} onChange={(e) => setH({ ...h, address: e.target.value })} placeholder={tr("ул. Чуй 100", "100 Chuy Ave", "Чүй пр. 100")} /></Field>
              <Field label={tr("Телефон / WhatsApp отеля", "Hotel phone / WhatsApp", "Мейманкананын телефону / WhatsApp")}><Input value={h.phone} onChange={(e) => setH({ ...h, phone: e.target.value })} placeholder="+996 555 123 456" /></Field>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={tr("Сколько этажей", "Number of floors", "Кабаттардын саны")}>
                  <Stepper value={floors} min={1} max={30} onChange={setFloorCount} />
                </Field>
                <Field label={tr("Номеров на этаже (для всех)", "Rooms per floor (for all)", "Кабатта бөлмө (баарына)")}>
                  <Stepper value={defaultRooms} min={0} max={99} onChange={applyAll} />
                </Field>
              </div>
              <div>
                <div className="mb-2 text-sm font-medium">{tr("При необходимости измените количество по каждому этажу", "Adjust individual floors if needed", "Керек болсо, ар бир кабатты өзгөртүңүз")}</div>
                <div className="grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {perFloor.map((n, i) => (
                    <div key={i} className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2">
                      <div>
                        <div className="text-sm font-medium">{tr("Этаж", "Floor", "Кабат")} {i + 1}</div>
                        <div className="text-xs text-muted-foreground">{n > 0 ? `${(i + 1) * 100 + 1}–${(i + 1) * 100 + n}` : "—"}</div>
                      </div>
                      <Stepper compact value={n} min={0} max={99} onChange={(v) => setPerFloor(perFloor.map((x, j) => (j === i ? v : x)))} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-lg bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground">
                {tr(`Будет создано номеров: ${total} на ${floors} эт.`, `Rooms to be created: ${total} on ${floors} floor(s)`, `Түзүлө турган бөлмөлөр: ${total}, ${floors} кабат`)}
                <span className="ml-1 font-normal text-muted-foreground">{tr("Номера, типы и ответственных можно изменить позже.", "You can edit numbers, types and assignees later.", "Номерлерди, түрлөрүн жана жооптууларды кийин өзгөртүүгө болот.")}</span>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={tr("Ваше имя *", "First name *", "Атыңыз *")}><Input value={o.firstName} onChange={(e) => setO({ ...o, firstName: e.target.value })} /></Field>
                <Field label={tr("Фамилия *", "Last name *", "Фамилияңыз *")}><Input value={o.lastName} onChange={(e) => setO({ ...o, lastName: e.target.value })} /></Field>
              </div>
              <Field label="Email *"><Input type="email" autoComplete="username" value={o.email} onChange={(e) => setO({ ...o, email: e.target.value })} placeholder="owner@hotel.kg" /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={tr("Пароль * (от 8 символов)", "Password * (8+ characters)", "Сырсөз * (8 белгиден)")}><Input type="password" autoComplete="new-password" value={o.password} onChange={(e) => setO({ ...o, password: e.target.value })} /></Field>
                <Field label={tr("Повторите пароль *", "Confirm password *", "Сырсөздү кайталаңыз *")}><Input type="password" autoComplete="new-password" value={o.confirm} onChange={(e) => setO({ ...o, confirm: e.target.value })} /></Field>
              </div>
              <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
                <div className="font-medium text-foreground">{h.hotelName} · {total} {tr("номеров", "rooms", "бөлмө")}</div>
                {tr("Вы станете владельцем: сможете создавать аккаунты сотрудников, планировать смены и видеть всё в отеле.", "You will be the owner: you can create employee accounts, plan shifts and see everything in the hotel.", "Сиз ээси болосуз: кызматкер аккаунттарын түзүп, сменаларды пландап, мейманканадагы баарын көрө аласыз.")}
              </div>
            </>
          )}

          <div className="flex items-center justify-between pt-2">
            {step > 1 ? <Button variant="outline" onClick={() => setStep(step - 1)}>{tr("Назад", "Back", "Артка")}</Button> : <Button asChild variant="ghost"><Link to="/auth">{tr("Уже есть аккаунт", "I have an account", "Аккаунтум бар")}</Link></Button>}
            {step < 3 ? <Button onClick={next}>{tr("Далее", "Next", "Улантуу")}</Button> : <Button onClick={submit} disabled={busy}>{tr("Создать отель", "Create hotel", "Мейманкананы түзүү")}</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stepper({ value, min, max, onChange, compact }: { value: number; min: number; max: number; onChange: (v: number) => void; compact?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <Button type="button" variant="outline" size="icon" className={compact ? "h-8 w-8" : ""} aria-label="-" onClick={() => onChange(clamp(value - 1, min, max))}><Minus className="h-4 w-4" /></Button>
      <Input className={cn("text-center tabular-nums-clean", compact ? "h-8 w-14" : "w-20")} inputMode="numeric" value={value} onChange={(e) => onChange(clamp(parseInt(e.target.value || "0", 10), min, max))} />
      <Button type="button" variant="outline" size="icon" className={compact ? "h-8 w-8" : ""} aria-label="+" onClick={() => onChange(clamp(value + 1, min, max))}><Plus className="h-4 w-4" /></Button>
    </div>
  );
}
