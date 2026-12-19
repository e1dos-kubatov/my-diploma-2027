import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/PublicHeader";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-4 space-y-4 text-sm leading-relaxed">{children}</div>
    </section>
  );
}

export default function Guide() {
  const { tr } = useI18n();
  const { me } = useAuth();

  const toc = [
    ["goal", tr("Цель проекта", "Project goal", "Долбоордун максаты")],
    ["roles", tr("Роли и права", "Roles", "Ролдор")],
    ["start", tr("Быстрый старт владельца", "Owner quick start", "Ээсинин тез башталышы")],
    ["scenarios", tr("Примеры из жизни", "Real-life examples", "Турмуштан мисалдар")],
    ["data", tr("Примеры данных", "Sample data", "Маалымат мисалдары")],
    ["integrations", tr("Gmail, WhatsApp, Google", "Gmail, WhatsApp, Google", "Gmail, WhatsApp, Google")],
    ["faq", tr("Вопросы и ответы", "FAQ", "Суроолор жана жооптор")],
  ];

  const problems = [
    [tr("График в WhatsApp-чатах и на бумаге", "The schedule lives in chats and on paper", "График чаттарда жана кагазда"), tr("Единый график: публикуется кнопкой, у каждого свой экран, уведомления приходят автоматически.", "One schedule: published with a button, a personal view for everyone, automatic notifications.", "Бирдиктүү график: баскыч менен жарыяланат, ар кимдин өз экраны, билдирмелер автоматтык келет.")],
    [tr("Непонятно, какие номера готовы", "Nobody knows which rooms are ready", "Кайсы бөлмөлөр даяр экени белгисиз"), tr("Доска номеров с живыми статусами и проверкой менеджера.", "A room board with live statuses and a manager inspection step.", "Түз статустагы бөлмөлөр тактасы жана менеджердин текшерүүсү.")],
    [tr("Задачи теряются в переписке", "Tasks get lost in conversations", "Тапшырмалар жазышууда жоголот"), tr("Задачи с исполнителем, сроком, приоритетом и фото.", "Tasks with an assignee, deadline, priority and photo.", "Аткаруучусу, мөөнөтү, артыкчылыгы жана сүрөтү бар тапшырмалар.")],
    [tr("Часы работы считают вручную", "Working hours are counted by hand", "Иш сааттары кол менен эсептелет"), tr("Отметки прихода и ухода, перерывы, табель и CSV для бухгалтера.", "Clock in/out, breaks, timesheet and CSV for the accountant.", "Келүү-кетүү, тыныгуу, табель жана бухгалтер үчүн CSV.")],
  ];

  const scenarios = [
    { t: tr("1. Новый сотрудник", "1. A new employee", "1. Жаңы кызматкер"),
      d: tr("Владелец: «Сотрудники» → «Добавить» → вводит имя, email aigul@hotel.kg и нажимает «Сгенерировать пароль». После сохранения появляется карточка доступа: её можно отправить через WhatsApp, Gmail или письмом из системы. Айгуль входит, система просит придумать свой пароль.",
        "Owner: Employees → Add → enters the name, e-mail aigul@hotel.kg and presses “Generate password”. After saving, an access card appears: send it via WhatsApp, Gmail or an e-mail from the system. Aigul signs in and is asked to choose her own password.",
        "Ээси: «Кызматкерлер» → «Кошуу» → атын, email aigul@hotel.kg жазып, «Сырсөз түзүү» басат. Сактагандан кийин кирүү картасы чыгат: аны WhatsApp, Gmail же системадан кат менен жөнөтүүгө болот. Айгүл кирет, система өз сырсөзүн коюуну суранат.") },
    { t: tr("2. Недельный график", "2. The weekly schedule", "2. Жумалык график"),
      d: tr("Смен-менеджер открывает «График смен» → «Планировать неделю»: выбирает сотрудников, шаблон 08:00–16:00 и дни Пн–Пт. Смены появляются как черновики. «Опубликовать» отправляет уведомление всем. Время везде в 24-часовом формате: 00:00–23:59.",
        "The shift manager opens Schedule → Plan week: picks staff, the 08:00–16:00 template and Mon–Fri. Shifts appear as drafts. Publish notifies everyone. Time is always 24-hour: 00:00–23:59.",
        "Смена менеджери «Смена графиги» → «Жумасын пландоо» ачат: кызматкерлерди, 08:00–16:00 үлгүсүн жана Дүй–Жум күндөрүн тандайт. Сменалар долбоор болуп чыгат. «Жарыялоо» баарына билдирме жөнөтөт. Убакыт ар дайым 24 саатта: 00:00–23:59.") },
    { t: tr("3. Выезд гостя → уборка", "3. Check-out → cleaning", "3. Конок чыкты → тазалоо"),
      d: tr("Ресепшн в «Проживаниях» нажимает «Выселить» для номера 103. Номер становится «грязным», горничной приходит задача. Она нажимает «Начать уборку» и «Готово», менеджер уборки ставит «Проверен» — номер снова свободен для заезда.",
        "Front desk presses Check out for room 103 in Stays. The room turns dirty and a task goes to the housekeeper. She presses Start cleaning and Done, the housekeeping manager marks Inspected — the room is ready again.",
        "Ресепшн «Жашоолордо» 103-бөлмө үчүн «Чыгаруу» басат. Бөлмө «кир» болот, тазалоочуга тапшырма келет. Ал «Тазалоону баштоо» жана «Даяр» басат, менеджер «Текшерилди» коёт — бөлмө кайра даяр.") },
    { t: tr("4. Обмен сменой", "4. Swapping a shift", "4. Смена алмашуу"),
      d: tr("Сотрудник в графике нажимает на свою смену → «Обменять» → выбирает коллегу. Менеджер на вкладке «Обмены» одобряет — график обновляется сам, оба получают уведомление.",
        "An employee clicks their shift → Swap → picks a colleague. A manager approves on the Swaps tab — the schedule updates itself and both get notified.",
        "Кызматкер графиктеги сменасын басып → «Алмаштыруу» → кесиптешин тандайт. Менеджер «Алмашуулар» өтмөгүндө макулдайт — график өзү жаңырат, экөөнө тең билдирме барат.") },
    { t: tr("5. Отзыв гостя по QR", "5. Guest review by QR", "5. QR аркылуу конок пикири"),
      d: tr("В «Настройках» откройте QR-код отзывов, распечатайте и поставьте на ресепшн или в номерах. Гость сканирует, ставит звёзды и пишет номер комнаты. Оценки видны в «Отзывах», а средний балл — на карточке номера.",
        "In Settings open the review QR code, print it and place it at the front desk or in rooms. The guest scans, rates with stars and enters the room. Ratings appear in Reviews, the average on each room card.",
        "«Жөндөөлөрдөн» пикир QR-кодун ачып, басып чыгарып, ресепшнге же бөлмөлөргө коюңуз. Конок сканерлеп, жылдыз коюп, бөлмө номерин жазат. Баалар «Пикирлерде» көрүнөт, орточо балл бөлмө картасында.") },
  ];

  const samples = [
    [tr("Сотрудник", "Employee", "Кызматкер"), "Айгуль Касымова · aigul@hotel.kg · +996 555 123 456 · " + tr("Горничная, отдел «Уборка»", "Housekeeper, dept. Housekeeping", "Тазалоочу, «Тазалоо» бөлүмү")],
    [tr("Смена", "Shift", "Смена"), tr("Пн–Пт 08:00–16:00, горничные; ночная смена 22:00–06:00 переходит на следующий день", "Mon–Fri 08:00–16:00 housekeepers; night shift 22:00–06:00 runs into the next day", "Дүй–Жум 08:00–16:00 тазалоочулар; түнкү смена 22:00–06:00 эртеси күнгө өтөт")],
    [tr("Задача", "Task", "Тапшырма"), tr("«Проверка кондиционера, №102» · высокий приоритет · срок завтра · исполнитель: техник", "“Check AC unit, room 102” · high priority · due tomorrow · assignee: technician", "«Кондиционерди текшерүү, №102» · жогорку артыкчылык · мөөнөтү эртең · аткаруучу: техник")],
    [tr("Техзаявка", "Maintenance", "Техникалык арыз"), tr("«Течёт кран в ванной, №203» · обычный приоритет", "“Leaking tap in the bathroom, room 203” · normal priority", "«Ваннадагы кран агып жатат, №203» · кадимки артыкчылык")],
    [tr("Объявление", "Announcement", "Кулактандыруу"), tr("«Завтра VIP-заезд: проверить номера 101–103 до 13:30»", "“Tomorrow VIP arrival: inspect rooms 101–103 by 13:30”", "«Эртең VIP келет: 101–103 бөлмөлөрдү 13:30га чейин текшериңиз»")],
  ];

  const integrations = [
    [tr("Gmail и почта", "Gmail & e-mail", "Gmail жана почта"), tr("Кнопка «Gmail» открывает готовое письмо в вашем Gmail. Если в настройках сервера включён SMTP (MAIL_*), система сама отправляет доступы сотрудникам и сообщения на почту.", "The Gmail button opens a ready-made message in your Gmail. If SMTP is enabled on the server (MAIL_*), the system itself e-mails credentials and messages.", "«Gmail» баскычы даяр катты Gmail'иңизде ачат. Серверде SMTP иштетилсе (MAIL_*), система кирүү маалыматтарын жана билдирүүлөрдү өзү почта менен жөнөтөт.")],
    ["WhatsApp", tr("Кнопка WhatsApp подставляет номер сотрудника и готовый текст: доступ, график недели, ссылка на отзыв. Оплаты и API не нужны — открывается ваш WhatsApp.", "The WhatsApp button fills in the employee’s number and a ready text: access, weekly schedule, review link. No fees or API — your own WhatsApp opens.", "WhatsApp баскычы кызматкердин номерин жана даяр текстти коёт: кирүү, жуманын графиги, пикир шилтемеси. Акы жана API керек эмес — өз WhatsApp'ыңыз ачылат.")],
    [tr("Google Календарь", "Google Calendar", "Google Календарь"), tr("У каждой смены есть кнопка «В Google Календарь», а у графика — выгрузка .ics (подходит для Google, Apple и Outlook).", "Every shift has an Add to Google Calendar button, and the schedule can be exported as .ics (works with Google, Apple, Outlook).", "Ар бир сменада «Google Календарга» баскычы бар, графикти .ics катары алууга болот (Google, Apple, Outlook).")],
    [tr("Вход через Google", "Sign in with Google", "Google аркылуу кирүү"), tr("Сотрудник входит кнопкой Google, если его Gmail-адрес добавил владелец. Включается переменной GOOGLE_CLIENT_ID на сервере.", "An employee can sign in with Google if the owner added their Gmail address. Enabled with GOOGLE_CLIENT_ID on the server.", "Ээси Gmail дарегин кошкон болсо, кызматкер Google баскычы менен кире алат. Серверде GOOGLE_CLIENT_ID менен иштетилет.")],
    [tr("Google Карты", "Google Maps", "Google Карталар"), tr("Адрес отеля в настройках открывается в Google Картах — удобно для гостей и новых сотрудников.", "The hotel address in Settings opens in Google Maps — handy for guests and new staff.", "Жөндөөлөрдөгү дарек Google Карталарда ачылат — коноктор жана жаңы кызматкерлер үчүн ыңгайлуу.")],
  ];

  const faq = [
    [tr("Может ли сотрудник зарегистрироваться сам?", "Can an employee register on their own?", "Кызматкер өзү катталышы мүмкүнбү?"), tr("Нет. Аккаунт создаёт владелец (или смен-менеджер для обычных сотрудников) и передаёт email и пароль. Без отеля в системе пользователя не существует.", "No. The owner (or a shift manager, for ordinary staff) creates the account and hands over e-mail and password. A user cannot exist without a hotel.", "Жок. Аккаунтту ээси (же смена менеджери — жөнөкөй кызматкерлер үчүн) түзүп, email жана сырсөз берет. Мейманканасыз колдонуучу жок.")],
    [tr("Что если сотрудник забыл пароль?", "What if an employee forgets the password?", "Кызматкер сырсөздү унутса эмне болот?"), tr("Владелец в карточке сотрудника нажимает «Новый пароль» — система создаст временный и покажет его один раз.", "The owner presses New password on the employee card — a temporary one is generated and shown once.", "Ээси кызматкердин картасында «Жаңы сырсөз» басат — убактылуу сырсөз түзүлүп, бир гана жолу көрсөтүлөт.")],
    [tr("Почему время без AM/PM?", "Why no AM/PM?", "Эмне үчүн убакыт AM/PM жок?"), tr("В гостиничной работе принят 24-часовой формат: 00:00–23:59. Он исключает путаницу между 08:00 и 20:00.", "Hotels work in 24-hour time: 00:00–23:59. It avoids mixing up 08:00 and 20:00.", "Мейманканада 24 сааттык формат колдонулат: 00:00–23:59. Бул 08:00 менен 20:00 чаташтырылышын болтурбайт.")],
    [tr("Можно ли вести несколько отелей?", "Can I run several hotels?", "Бир нече мейманкана жүргүзсө болобу?"), tr("Каждый отель — отдельное пространство со своими данными. Данные разных отелей никогда не смешиваются.", "Each hotel is a separate workspace with its own data. Data of different hotels is never mixed.", "Ар бир мейманкана өзүнүн маалыматы менен өзүнчө мейкиндик. Ар кыл мейманканалардын маалыматы эч качан аралашпайт.")],
  ];

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{tr("Содержание", "Contents", "Мазмуну")}</div>
          <nav className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {toc.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">{label}</a>)}
          </nav>
        </aside>

        <div className="space-y-12">
          <div>
            <h1 className="text-3xl font-bold">{tr("Справка и примеры", "Help & examples", "Жардам жана мисалдар")}</h1>
            <p className="mt-2 text-muted-foreground">{tr("Коротко о том, зачем нужна система и как с ней работать каждый день.", "A short guide to why the system exists and how to use it every day.", "Система эмне үчүн керек жана аны күн сайын кантип колдонуу керек.")}</p>
          </div>

          <Section id="goal" title={tr("Цель проекта", "Project goal", "Долбоордун максаты")}>
            <p>{tr("H-Work — единая рабочая система для небольших и средних отелей, гостевых домов и баз отдыха Кыргызстана. Цель — заменить разрозненные чаты, таблицы и бумажные графики одним понятным местом, где у каждого сотрудника есть только то, что нужно для его работы.", "H-Work is a single work system for small and medium hotels, guest houses and resorts in Kyrgyzstan. The goal is to replace scattered chats, spreadsheets and paper rosters with one clear place where every employee sees only what they need.", "H-Work — Кыргызстандагы чакан жана орто мейманканалар, конок үйлөрү жана эс алуу базалары үчүн бирдиктүү иш системасы. Максат — чачыранды чаттарды, таблицаларды жана кагаз графиктерди ар бир кызматкер өзүнө керегин гана көргөн бир түшүнүктүү жер менен алмаштыруу.")}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {problems.map(([p, s]) => (
                <div key={p} className="rounded-xl border bg-card p-4">
                  <div className="font-semibold text-status-danger">{p}</div>
                  <div className="mt-1 text-muted-foreground">→ {s}</div>
                </div>
              ))}
            </div>
          </Section>

          <Section id="roles" title={tr("Роли и права", "Roles", "Ролдор")}>
            <ul className="list-disc space-y-1.5 pl-5">
              <li><b>{tr("Владелец", "Owner", "Ээси")}</b> — {tr("всё, включая настройки, аккаунты и журнал действий", "everything, including settings, accounts and the audit log", "баары, анын ичинде жөндөөлөр, аккаунттар жана аракеттер журналы")}</li>
              <li><b>{tr("Администратор", "Front desk admin", "Администратор")}</b> — {tr("заезды, выезды, номера, отзывы", "stays, rooms, reviews", "жашоолор, бөлмөлөр, пикирлер")}</li>
              <li><b>{tr("Смен-менеджер", "Shift manager", "Смена менеджери")}</b> — {tr("график, отпуска, табели, сотрудники", "schedule, leave, timesheets, staff", "график, өргүүлөр, табелдер, кызматкерлер")}</li>
              <li><b>{tr("Менеджер уборки", "Housekeeping manager", "Тазалоо менеджери")}</b> — {tr("инспекция номеров, задачи уборки", "room inspections, cleaning tasks", "бөлмөлөрдү текшерүү, тазалоо тапшырмалары")}</li>
              <li><b>{tr("Сотрудник", "Employee", "Кызматкер")}</b> — {tr("свои смены, задачи, время, заявки", "own shifts, tasks, time, requests", "өз сменалары, тапшырмалары, убактысы, арыздары")}</li>
            </ul>
            <p className="text-muted-foreground">{tr("Подробная таблица прав — в разделе «Мои права» после входа.", "The detailed permission table is in My access after signing in.", "Укуктардын толук таблицасы кирген соң «Менин укуктарым» бөлүмүндө.")}</p>
          </Section>

          <Section id="start" title={tr("Быстрый старт владельца", "Owner quick start", "Ээсинин тез башталышы")}>
            <ol className="list-decimal space-y-2 pl-5">
              <li>{tr("Зарегистрируйте отель: название, этажи и количество номеров на каждом этаже.", "Register the hotel: name, floors and rooms per floor.", "Мейманкананы каттаңыз: аталышы, кабаттар жана ар бир кабаттагы бөлмөлөр.")}</li>
              <li>{tr("Проверьте номера в «Номера и уборка»: измените типы и назначьте горничных.", "Check the rooms in Rooms: adjust types and assign housekeepers.", "«Бөлмөлөр жана тазалоо» бөлүмүндө бөлмөлөрдү текшериңиз: түрлөрүн өзгөртүп, тазалоочуларды дайындаңыз.")}</li>
              <li>{tr("Добавьте сотрудников и передайте им доступ (WhatsApp / Gmail / письмо).", "Add employees and hand over access (WhatsApp / Gmail / e-mail).", "Кызматкерлерди кошуп, аларга кирүү маалыматын бериңиз (WhatsApp / Gmail / кат).")}</li>
              <li>{tr("Составьте график на неделю и опубликуйте.", "Plan the week’s schedule and publish it.", "Жумалык графикти түзүп, жарыялаңыз.")}</li>
              <li>{tr("Распечатайте QR для отзывов и поставьте на ресепшн.", "Print the review QR and put it at the front desk.", "Пикир QR-кодун басып чыгарып, ресепшнге коюңуз.")}</li>
            </ol>
            <Button asChild><Link to={me ? "/dashboard" : "/register"}>{me ? tr("Открыть кабинет", "Open the app", "Кабинетти ачуу") : tr("Зарегистрировать отель", "Register your hotel", "Мейманкананы каттоо")}</Link></Button>
          </Section>

          <Section id="scenarios" title={tr("Примеры из жизни", "Real-life examples", "Турмуштан мисалдар")}>
            <div className="grid gap-3">
              {scenarios.map((s) => (
                <div key={s.t} className="rounded-xl border bg-card p-4">
                  <div className="font-semibold">{s.t}</div>
                  <p className="mt-1 text-muted-foreground">{s.d}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="data" title={tr("Примеры данных", "Sample data", "Маалымат мисалдары")}>
            <div className="divide-y rounded-xl border bg-card">
              {samples.map(([k, v]) => (
                <div key={k} className="grid gap-1 p-3 sm:grid-cols-[140px_1fr]"><div className="font-medium">{k}</div><div className="text-muted-foreground">{v}</div></div>
              ))}
            </div>
          </Section>

          <Section id="integrations" title={tr("Gmail, WhatsApp, Google", "Gmail, WhatsApp, Google", "Gmail, WhatsApp, Google")}>
            <div className="grid gap-3 sm:grid-cols-2">
              {integrations.map(([k, v]) => (
                <div key={k} className="rounded-xl border bg-card p-4"><div className="font-semibold">{k}</div><p className="mt-1 text-muted-foreground">{v}</p></div>
              ))}
            </div>
          </Section>

          <Section id="faq" title={tr("Вопросы и ответы", "FAQ", "Суроолор жана жооптор")}>
            <div className="space-y-3">
              {faq.map(([q, a]) => (
                <details key={q} className="rounded-xl border bg-card p-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-muted-foreground">{a}</p></details>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}
