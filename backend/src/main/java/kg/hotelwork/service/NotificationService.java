package kg.hotelwork.service;

import kg.hotelwork.domain.AppNotification;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.repo.EmployeeRepo;
import kg.hotelwork.repo.NotificationRepo;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {
    private final NotificationRepo repo;
    private final EmployeeRepo employees;
    private final PushService push;

    public NotificationService(NotificationRepo repo, EmployeeRepo employees, PushService push) {
        this.repo = repo;
        this.employees = employees;
        this.push = push;
    }

    /**
     * Stores a notification in the language of the recipient and sends a push message.
     * titleKey / bodyKey are English texts that Msg translates; {0}, {1} are filled from args.
     */
    public void notify(Long hotelId, Long userId, String titleKey, String bodyKey, Object... args) {
        if (userId == null) return;
        String lang = employees.findById(userId).map(Employee::getLocale).orElse("ru");
        String title = Msg.tl(lang, titleKey, args);
        String body = bodyKey == null ? null : Msg.tl(lang, bodyKey, args);
        AppNotification n = new AppNotification();
        n.setHotelId(hotelId);
        n.setUserId(userId);
        n.setTitle(title);
        n.setBody(body);
        repo.save(n);
        push.send(userId, title, body == null ? "" : body);
    }
}
