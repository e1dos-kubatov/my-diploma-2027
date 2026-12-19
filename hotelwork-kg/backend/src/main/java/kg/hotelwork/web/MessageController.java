package kg.hotelwork.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import kg.hotelwork.domain.*;
import kg.hotelwork.repo.ChatRepo;
import kg.hotelwork.repo.DeviceTokenRepo;
import kg.hotelwork.repo.EmployeeRepo;
import kg.hotelwork.repo.NotificationRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.Guard;
import kg.hotelwork.service.EmailService;
import kg.hotelwork.service.Msg;
import kg.hotelwork.service.NotificationService;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class MessageController {
    private final ChatRepo chats;
    private final EmployeeRepo employees;
    private final NotificationRepo notificationRepo;
    private final DeviceTokenRepo devices;
    private final NotificationService notifications;
    private final EmailService email;

    public MessageController(ChatRepo chats, EmployeeRepo employees, NotificationRepo notificationRepo,
                             DeviceTokenRepo devices, NotificationService notifications, EmailService email) {
        this.email = email;
        this.chats = chats;
        this.employees = employees;
        this.notificationRepo = notificationRepo;
        this.devices = devices;
        this.notifications = notifications;
    }

    public record MessageReq(Long recipientId, @NotBlank String body, Boolean sendEmail) {}
    public record DeviceReq(@NotBlank String token, String platform) {}

    @GetMapping("/messages")
    public List<ChatMessage> messages(@AuthenticationPrincipal Employee me) {
        return chats.visible(me.getHotelId(), me.getId(), PageRequest.of(0, 200));
    }

    @PostMapping("/messages")
    @Transactional
    public ChatMessage send(@AuthenticationPrincipal Employee me, @Valid @RequestBody MessageReq req) {
        ChatMessage m = new ChatMessage();
        m.setHotelId(me.getHotelId());
        m.setSenderId(me.getId());
        m.setBody(req.body().trim());
        String sender = me.getFirstName() + " " + me.getLastName();
        if (req.recipientId() == null) {
            Guard.require(Access.broadcast(me.getRole()));
            for (Employee e : employees.findByHotelIdOrderByFirstNameAsc(me.getHotelId())) {
                if (!e.getId().equals(me.getId()) && !"INACTIVE".equals(e.getStatus())) {
                    notifications.notify(me.getHotelId(), e.getId(), "Announcement from {0}", "{1}", sender, m.getBody());
                    if (Boolean.TRUE.equals(req.sendEmail())) mail(e, me, m.getBody());
                }
            }
        } else {
            Employee to = Guard.own(employees.findById(req.recipientId()), me);
            m.setRecipientId(to.getId());
            notifications.notify(me.getHotelId(), to.getId(), "Message from {0}", "{1}", sender, m.getBody());
            if (Boolean.TRUE.equals(req.sendEmail())) mail(to, me, m.getBody());
        }
        return chats.save(m);
    }

    /** Marks a direct message addressed to me as read. */
    @PostMapping("/messages/{id}/read")
    public ChatMessage read(@AuthenticationPrincipal Employee me, @PathVariable Long id) {
        ChatMessage m = Guard.own(chats.findById(id), me);
        if (me.getId().equals(m.getRecipientId()) && m.getReadAt() == null) {
            m.setReadAt(Instant.now());
            return chats.save(m);
        }
        return m;
    }

    private void mail(Employee to, Employee from, String body) {
        email.send(to.getEmail(), Msg.tl(to.getLocale(), "Message from {0} ({1})", from.getFirstName() + " " + from.getLastName(), from.getJobTitle() == null ? "" : from.getJobTitle()), body);
    }

    @GetMapping("/notifications")
    public List<AppNotification> notifications(@AuthenticationPrincipal Employee me) {
        return notificationRepo.findTop20ByUserIdOrderByCreatedAtDesc(me.getId());
    }

    @PostMapping("/notifications/read-all")
    @Transactional
    public Map<String, Integer> readAll(@AuthenticationPrincipal Employee me) {
        return Map.of("updated", notificationRepo.markAllRead(me.getId(), Instant.now()));
    }

    /** Called by the Flutter app after Firebase registration so the server can send push notifications. */
    @PostMapping("/devices")
    public Map<String, Boolean> registerDevice(@AuthenticationPrincipal Employee me, @Valid @RequestBody DeviceReq req) {
        DeviceToken d = devices.findByToken(req.token()).orElseGet(DeviceToken::new);
        d.setHotelId(me.getHotelId());
        d.setUserId(me.getId());
        d.setToken(req.token());
        d.setPlatform(req.platform());
        devices.save(d);
        return Map.of("ok", true);
    }
}
