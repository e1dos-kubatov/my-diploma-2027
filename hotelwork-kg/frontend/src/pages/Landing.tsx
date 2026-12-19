import { Link } from "react-router-dom";
import {
  ArrowRight, BedDouble, CalendarClock, CheckSquare, Clock, DoorOpen, Mail, ShieldCheck, Star, Users, Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/PublicHeader";
import { useI18n } from "@/lib/i18n";

export default function Landing() {
  const { tr } = useI18n();

  const features = [
    { icon: CalendarClock, t: tr("График смен", "Shift schedule", "Смена графиги"), d: tr("Недельная сетка, копирование недели, открытые смены, обмены. Сотрудники видят график только после публикации.", "Weekly grid, copy a week, open shifts, swaps. Staff see the plan only after you publish it.", "Жумалык торчо, жумаларды көчүрүү, ачык сменалар, алмашуу. Кызматкерлер графикти жарыялагандан кийин гана көрөт.") },
    { icon: DoorOpen, t: tr("Номера и уборка", "Rooms & housekeeping", "Бөлмөлөр жана тазалоо"), d: tr("Доска готовности: грязный → уборка → убран → проверен. Горничная и менеджер видят одно и то же.", "Readiness board: dirty → cleaning → clean → inspected. Housekeepers and managers see the same thing.", "Даярдык тактасы: кир → тазалоо → таза → текшерилди. Бардыгы бирдей маалыматты көрөт.") },
    { icon: CheckSquare, t: tr("Задачи с фото", "Tasks with photos", "Сүрөттүү тапшырмалар"), d: tr("Назначайте задачи, прикладывайте фото, следите за сроками и приоритетами.", "Assign tasks, attach photos, track deadlines and priorities.", "Тапшырма дайындаңыз, сүрөт тиркеңиз, мөөнөттү жана артыкчылыкты көзөмөлдөңүз.") },
    { icon: Clock, t: tr("Учёт времени", "Time clock", "Убакыт эсеби"), d: tr("Приход, перерыв, уход в один клик. Табель, утверждение и выгрузка в CSV.", "Clock in, break, clock out in one tap. Timesheets, approval and CSV export.", "Келүү, тыныгуу, кетүү — бир басуу менен. Табель, макулдоо жана CSV экспорт.") },
    { icon: Wrench, t: tr("Техзаявки", "Maintenance", "Техникалык арыздар"), d: tr("Горничная сообщила о поломке — техник получил уведомление и взял в работу.", "A housekeeper reports a fault, the technician is notified and takes it on.", "Тазалоочу бузулууну билдирди — техник билдирме алып, иштей баштайт.") },
    { icon: BedDouble, t: tr("Заезды и выезды", "Check-in & check-out", "Кирүү жана чыгуу"), d: tr("При выезде номер сам становится грязным и создаётся задача на уборку.", "On check-out the room turns dirty and a cleaning task is created automatically.", "Конок чыкканда бөлмө өзү кир болуп, тазалоо тапшырмасы түзүлөт.") },
    { icon: Star, t: tr("Отзывы гостей", "Guest reviews", "Коноктордун пикирлери"), d: tr("QR-код или ссылка для отзыва. Оценки по номерам и средний рейтинг.", "QR code or link for feedback. Ratings per room and an overall average.", "Пикир үчүн QR-код же шилтеме. Бөлмөлөр боюнча баа жана орточо рейтинг.") },
    { icon: Mail, t: tr("Gmail, WhatsApp, Google", "Gmail, WhatsApp, Google", "Gmail, WhatsApp, Google"), d: tr("Отправка доступа на почту или в WhatsApp, график в Google Календарь, вход через Google.", "Send access by e-mail or WhatsApp, add shifts to Google Calendar, sign in with Google.", "Кирүү маалыматын почта же WhatsApp аркылуу жөнөтүү, графикти Google Календарга кошуу, Google аркылуу кирүү.") },
  ];

  const steps = [
    { n: 1, t: tr("Владелец регистрирует отель", "The owner registers the hotel", "Ээси мейманкананы каттайт"), d: tr("Название, этажи и количество номеров на каждом этаже — номера создаются автоматически.", "Name, floors and rooms per floor — rooms are created automatically.", "Аталышы, кабаттар жана ар бир кабаттагы бөлмөлөр — бөлмөлөр автоматтык түзүлөт.") },
    { n: 2, t: tr("Владелец выдаёт доступ команде", "The owner gives the team access", "Ээси команданы кирүү менен камсыздайт"), d: tr("Создаёт аккаунт каждому сотруднику и передаёт email и пароль. Сам зарегистрироваться сотрудник не может.", "Creates an account for every employee and hands over e-mail and password. Staff cannot self-register.", "Ар бир кызматкерге аккаунт түзүп, email жана сырсөздү берет. Кызматкер өзү катталбайт.") },
    { n: 3, t: tr("Менеджер планирует и публикует график", "A manager plans and publishes the schedule", "Менеджер графикти пландап жарыялайт"), d: tr("Сотрудники получают уведомление и видят смены в 24-часовом формате.", "Staff get a notification and see their shifts in 24-hour format.", "Кызматкерлер билдирме алып, сменаларын 24 сааттык форматта көрөт.") },
    { n: 4, t: tr("Команда работает в одном месте", "The team works in one place", "Команда бир жерде иштейт"), d: tr("Отмечают приход, убирают номера, закрывают задачи, пишут друг другу.", "Clock in, clean rooms, close tasks, message each other.", "Келгенин белгилейт, бөлмөлөрдү тазалайт, тапшырмаларды жабат, бири-бирине жазат.") },
  ];

  const roles = [
    { r: tr("Владелец", "Owner", "Ээси"), d: tr("Видит всё, настраивает отель, создаёт аккаунты, смотрит журнал действий.", "Sees everything, configures the hotel, creates accounts, reads the audit log.", "Баарын көрөт, мейманкананы жөндөйт, аккаунттарды түзөт, аракеттер журналын карайт.") },
    { r: tr("Администратор ресепшн", "Front desk admin", "Ресепшн администратору"), d: tr("Заезды, выезды, номера, отзывы гостей.", "Check-ins, check-outs, rooms, guest reviews.", "Кирүү, чыгуу, бөлмөлөр, коноктордун пикирлери.") },
    { r: tr("Смен-менеджер", "Shift manager", "Смена менеджери"), d: tr("График, отпуска, табели, сотрудники.", "Schedule, leave, timesheets, staff.", "График, өргүүлөр, табелдер, кызматкерлер.") },
    { r: tr("Менеджер уборки", "Housekeeping manager", "Тазалоо менеджери"), d: tr("Инспекция номеров, задачи уборки, смены отдела.", "Room inspections, cleaning tasks, department shifts.", "Бөлмөлөрдү текшерүү, тазалоо тапшырмалары, бөлүмдүн сменалары.") },
    { r: tr("Сотрудник", "Employee", "Кызматкер"), d: tr("Свои смены, задачи, отметки времени, заявки на отпуск.", "Own shifts, tasks, time clock, leave requests.", "Өз сменалары, тапшырмалары, убакыт белгилери, өргүү арыздары.") },
  ];

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 lg:grid-cols-2 lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />{tr("Для отелей и гостевых домов Кыргызстана", "For hotels and guest houses in Kyrgyzstan", "Кыргызстандын мейманканалары жана конок үйлөрү үчүн")}
          </span>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            {tr("Вся команда отеля — в одном спокойном месте", "Your whole hotel team in one calm place", "Мейманкананын бүт командасы — бир тынч жерде")}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            {tr("Хватит переписок в мессенджерах и бумажных графиков. H-Work связывает владельца, менеджеров, ресепшн и горничных: кто работает, какие номера готовы, что нужно сделать прямо сейчас.",
              "No more messenger chaos and paper rosters. H-Work connects owners, managers, front desk and housekeepers: who is working, which rooms are ready, what needs doing right now.",
              "Мессенджердеги баш аламандык жана кагаз графиктер жок. H-Work ээни, менеджерлерди, ресепшнди жана тазалоочуларды бириктирет: ким иштейт, кайсы бөлмөлөр даяр, азыр эмне кылуу керек.")}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/register">{tr("Зарегистрировать отель", "Register your hotel", "Мейманкананы каттоо")}<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/auth?demo=1">{tr("Посмотреть демо", "Try the demo", "Демону көрүү")}</Link></Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            {tr("Вы сотрудник? Регистрироваться не нужно: владелец отеля создаст ваш аккаунт и передаст email и пароль.",
              "Are you an employee? No sign-up needed: the hotel owner creates your account and gives you an e-mail and password.",
              "Кызматкерсизби? Катталуунун кереги жок: мейманкана ээси аккаунт түзүп, email жана сырсөз берет.")}
          </p>
        </div>

        <div className="surface-card space-y-3 p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{tr("Пример одного утра", "One morning, for example", "Бир эртең мисалы")}</div>
          {[
            [tr("08:30 Гость выехал из номера 103", "08:30 The guest checks out of room 103", "08:30 Конок 103-бөлмөдөн чыкты"), "bg-status-info-bg text-status-info"],
            [tr("Номер стал «грязным», создана задача на уборку", "Room turns “dirty”, a cleaning task is created", "Бөлмө «кир» болду, тазалоо тапшырмасы түзүлдү"), "bg-status-warning-bg text-status-warning"],
            [tr("Айгуль получила уведомление и начала уборку", "Aigul gets a notification and starts cleaning", "Айгүл билдирме алып, тазалоону баштады"), "bg-status-info-bg text-status-info"],
            [tr("Менеджер уборки проверил — номер готов к заезду", "The housekeeping manager inspects — ready for arrival", "Тазалоо менеджери текшерди — бөлмө даяр"), "bg-status-success-bg text-status-success"],
          ].map(([text, cls], i) => (
            <div key={i} className={`rounded-lg px-4 py-3 text-sm font-medium ${cls}`}>{text}</div>
          ))}
        </div>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="text-2xl font-bold">{tr("Что умеет система", "What the system does", "Система эмне кыла алат")}</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.t} className="surface-card p-5">
                <f.icon className="h-6 w-6 text-primary" />
                <div className="mt-3 font-semibold">{f.t}</div>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold">{tr("Как начать за 10 минут", "Get started in 10 minutes", "10 мүнөттө баштоо")}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {steps.map((s) => (
            <div key={s.n} className="relative rounded-xl border bg-card p-5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{s.n}</div>
              <div className="mt-3 font-semibold">{s.t}</div>
              <p className="mt-1.5 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="flex items-center gap-2 text-2xl font-bold"><Users className="h-6 w-6 text-primary" />{tr("Кто что видит", "Who sees what", "Ким эмнени көрөт")}</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">{tr("Права проверяются на сервере: скрытая кнопка — не единственная защита.", "Permissions are enforced on the server: a hidden button is not the only protection.", "Укуктар серверде текшерилет: жашырылган баскыч жалгыз коргоо эмес.")}</p>
          <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {roles.map((r) => (
              <div key={r.r} className="rounded-xl border bg-background p-4">
                <div className="font-semibold">{r.r}</div>
                <p className="mt-1 text-sm text-muted-foreground">{r.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Button asChild size="lg"><Link to="/register">{tr("Начать бесплатно", "Start now", "Азыр баштоо")}</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/guide">{tr("Подробная справка и примеры", "Full guide and examples", "Толук жардам жана мисалдар")}</Link></Button>
          </div>
        </div>
      </section>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">© H-Service · HotelWork KG</footer>
    </div>
  );
}
