package kg.hotelwork.service;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.util.HashMap;
import java.util.Map;

/**
 * Server-side texts in three languages. The English text is the key; {0}, {1} are placeholders.
 * The language comes from the Accept-Language header (the web client sends ru | ky | en).
 */
public final class Msg {
    private static final Map<String, String[]> D = new HashMap<>();

    private static void p(String en, String ru, String ky) { D.put(en, new String[]{ru, ky}); }

    static {
        // errors
        p("Not found", "Не найдено", "Табылган жок");
        p("Not allowed for your role", "Недоступно для вашей роли", "Сиздин ролуңузга уруксат жок");
        p("Email is already registered", "Этот email уже зарегистрирован", "Бул email мурунтан катталган");
        p("Wrong email or password", "Неверный email или пароль", "Email же сырсөз туура эмес");
        p("Account is deactivated", "Аккаунт отключён", "Аккаунт өчүрүлгөн");
        p("Password must be at least 8 characters", "Пароль должен быть не короче 8 символов", "Сырсөз кеминде 8 белги болушу керек");
        p("You cannot change your own role", "Нельзя изменить собственную роль", "Өз ролуңузду өзгөртүүгө болбойт");
        p("This employee already has an overlapping shift on that day", "У сотрудника уже есть пересекающаяся смена в этот день", "Кызматкерде ошол күнү кесилишкен смена бар");
        p("Employee is on approved leave on that day", "Сотрудник в согласованном отпуске в этот день", "Кызматкер ошол күнү өргүүдө");
        p("Unknown status", "Неизвестный статус", "Белгисиз абал");
        p("Only images are allowed", "Разрешены только изображения", "Сүрөттөр гана уруксат");
        p("Object storage is unavailable", "Хранилище файлов недоступно", "Файл сактагычы жеткиликсиз");
        p("No photo", "Фото нет", "Сүрөт жок");
        p("Room is already occupied", "Номер уже занят", "Бөлмө бош эмес");
        p("Room is out of order", "Номер вне эксплуатации", "Бөлмө колдонулбайт");
        p("Check-out must be after check-in", "Выезд должен быть позже заезда", "Чыгуу күнү келүү күнүнөн кийин болушу керек");
        p("Stay is already closed", "Проживание уже закрыто", "Жашоо жабылган");
        p("End date must not be before start date", "Дата окончания раньше даты начала", "Аяктоо күнү башталуудан эрте");
        p("Request was already decided", "Заявка уже рассмотрена", "Арыз мурунтан каралган");
        p("Only pending requests can be cancelled", "Отменить можно только заявку на рассмотрении", "Каралып жаткан арызды гана жокко чыгарууга болот");
        p("You are already clocked in", "Вы уже отметили приход", "Сиз келгениңизди белгилеп койгонсуз");
        p("You are not clocked in", "Вы не на смене", "Сиз сменада эмессиз");
        p("Break already started", "Перерыв уже начат", "Тыныгуу башталган");
        p("No break in progress", "Перерыв не начат", "Тыныгуу башталган эмес");
        p("Shift is still open", "Смена ещё не закрыта", "Смена али жабыла элек");
        p("Rating must be between 1 and 5", "Оценка должна быть от 1 до 5", "Баа 1ден 5ке чейин болушу керек");
        p("Review link not found", "Ссылка на отзыв не найдена", "Пикир шилтемеси табылган жок");
        p("Data conflict", "Конфликт данных", "Маалымат дал келбейт");
        p("Validation failed", "Проверьте введённые данные", "Киргизилген маалыматты текшериңиз");
        p("Shift is already assigned", "Смена уже назначена", "Смена мурунтан дайындалган");
        p("Wrong current password", "Неверный текущий пароль", "Азыркы сырсөз туура эмес");
        p("Google sign-in is not configured", "Вход через Google не настроен", "Google аркылуу кирүү орнотулган эмес");
        p("Google sign-in failed", "Не удалось войти через Google", "Google аркылуу кирүү ишке ашкан жок");
        p("This Google account is not linked to any employee. Ask the hotel owner to create your account.", "Этот Google-аккаунт не привязан к сотруднику. Попросите владельца отеля создать вам аккаунт.", "Бул Google аккаунт кызматкерге байланышкан эмес. Мейманкана ээсинен аккаунт түзүп берүүнү сураныңыз.");
        p("Email sending is not configured", "Отправка почты не настроена", "Почта жөнөтүү орнотулган эмес");
        p("Email could not be sent", "Не удалось отправить письмо", "Кат жөнөтүлгөн жок");
        p("Add at least one floor with rooms", "Добавьте хотя бы один этаж с номерами", "Кеминде бир кабатка бөлмөлөрдү кошуңуз");
        p("Too many rooms", "Слишком много номеров", "Бөлмөлөр өтө көп");
        p("Only the owner can do this", "Это может сделать только владелец", "Муну ээси гана жасай алат");
        // notifications
        p("Schedule published", "График опубликован", "График жарыяланды");
        p("Your shifts for {0} – {1} are available.", "Ваши смены на {0} – {1} доступны.", "{0} – {1} үчүн сменаларыңыз жеткиликтүү.");
        p("New task", "Новая задача", "Жаңы тапшырма");
        p("Room to clean", "Номер на уборку", "Тазалоо керек бөлмө");
        p("Room {0}", "Номер {0}", "{0}-бөлмө");
        p("Maintenance request", "Техническая заявка", "Техникалык арыз");
        p("Leave approved", "Отпуск согласован", "Өргүү макулдашылды");
        p("Leave rejected", "Заявка на отпуск отклонена", "Өргүү арызы четке кагылды");
        p("Announcement from {0}", "Объявление от {0}", "{0} жарыясы");
        p("Message from {0}", "Сообщение от {0}", "{0} кабары");
        p("Shift swap request", "Запрос на обмен сменой", "Смена алмашуу суроосу");
        p("Shift swap approved", "Обмен сменой одобрен", "Смена алмашуу макулдашылды");
        p("Shift swap rejected", "Обмен сменой отклонён", "Смена алмашуу четке кагылды");
        p("{0} wants to swap the shift on {1}", "{0} хочет обменять смену {1}", "{0} {1} күнүндөгү сменаны алмашкысы келет");
        p("The shift on {0} was changed", "Смена {0} изменена", "{0} күнүндөгү смена өзгөрдү");
        // e-mails
        p("Your H-Work account for {0}", "Ваш аккаунт H-Work для «{0}»", "«{0}» үчүн H-Work аккаунтуңуз");
        p("Hello, {0}!\n\nThe owner of {1} created an H-Work account for you.\n\nWebsite: {2}\nEmail: {3}\nPassword: {4}\n\nYou will be asked to choose your own password after the first sign-in.",
          "Здравствуйте, {0}!\n\nВладелец «{1}» создал для вас аккаунт в H-Work.\n\nСайт: {2}\nEmail: {3}\nПароль: {4}\n\nПосле первого входа система попросит вас придумать свой пароль.",
          "Саламатсызбы, {0}!\n\n«{1}» ээси сизге H-Work аккаунтун түздү.\n\nСайт: {2}\nEmail: {3}\nСырсөз: {4}\n\nБиринчи кирүүдөн кийин өз сырсөзүңүздү коюуну сунуштайбыз.");
        p("Message from {0} ({1})", "Сообщение от {0} ({1})", "{0} кабары ({1})");
    }

    private Msg() {}

    public static String lang() {
        try {
            if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs) {
                HttpServletRequest req = attrs.getRequest();
                String h = req.getHeader("Accept-Language");
                if (h != null && h.length() >= 2) return h.substring(0, 2).toLowerCase();
            }
        } catch (Exception ignored) { }
        return "en";
    }

    /** Translate into an explicit language. */
    public static String tl(String lang, String key, Object... args) {
        String[] v = D.get(key);
        String s = key;
        if (v != null) {
            if ("ru".equals(lang)) s = v[0];
            else if ("ky".equals(lang)) s = v[1];
        }
        for (int i = 0; i < args.length; i++) s = s.replace("{" + i + "}", String.valueOf(args[i]));
        return s;
    }

    /** Translate into the language of the current HTTP request. */
    public static String t(String key, Object... args) {
        return tl(lang(), key, args);
    }
}
