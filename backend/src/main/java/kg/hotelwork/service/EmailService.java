package kg.hotelwork.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/** Sends plain-text e-mails through SMTP (Gmail by default, see MAIL_* variables). */
@Service
public class EmailService {
    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender sender;
    private final boolean enabled;
    private final String from;

    public EmailService(ObjectProvider<JavaMailSender> sender,
                        @Value("${app.mail-enabled:false}") boolean enabled,
                        @Value("${app.mail-from:}") String from,
                        @Value("${spring.mail.username:}") String username) {
        this.sender = sender.getIfAvailable();
        this.enabled = enabled && this.sender != null;
        this.from = (from == null || from.isBlank()) ? username : from;
    }

    public boolean enabled() { return enabled; }

    public boolean send(String to, String subject, String text) {
        if (!enabled) return false;
        try {
            SimpleMailMessage m = new SimpleMailMessage();
            if (from != null && !from.isBlank()) m.setFrom(from);
            m.setTo(to);
            m.setSubject(subject);
            m.setText(text);
            sender.send(m);
            return true;
        } catch (Exception e) {
            log.warn("E-mail to {} failed: {}", to, e.getMessage());
            return false;
        }
    }
}
