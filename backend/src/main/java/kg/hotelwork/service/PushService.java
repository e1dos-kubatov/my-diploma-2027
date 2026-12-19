package kg.hotelwork.service;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessaging;
import jakarta.annotation.PostConstruct;
import kg.hotelwork.domain.DeviceToken;
import kg.hotelwork.repo.DeviceTokenRepo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.FileInputStream;
import java.io.InputStream;

/** Sends push notifications through Firebase Cloud Messaging when credentials are configured. */
@Service
public class PushService {
    private static final Logger log = LoggerFactory.getLogger(PushService.class);

    private final DeviceTokenRepo tokens;
    private final String credentialsPath;
    private boolean enabled = false;

    public PushService(DeviceTokenRepo tokens, @Value("${app.fcm.credentials-path:}") String credentialsPath) {
        this.tokens = tokens;
        this.credentialsPath = credentialsPath;
    }

    @PostConstruct
    void init() {
        if (credentialsPath == null || credentialsPath.isBlank()) {
            log.info("FCM disabled (FCM_CREDENTIALS_PATH is empty)");
            return;
        }
        try (InputStream in = new FileInputStream(credentialsPath)) {
            FirebaseOptions options = FirebaseOptions.builder()
                .setCredentials(GoogleCredentials.fromStream(in))
                .build();
            if (FirebaseApp.getApps().isEmpty()) FirebaseApp.initializeApp(options);
            enabled = true;
            log.info("FCM enabled");
        } catch (Exception e) {
            log.warn("FCM could not be initialised: {}", e.getMessage());
        }
    }

    public void send(Long userId, String title, String body) {
        if (!enabled) return;
        for (DeviceToken device : tokens.findByUserId(userId)) {
            try {
                com.google.firebase.messaging.Message message = com.google.firebase.messaging.Message.builder()
                    .setToken(device.getToken())
                    .setNotification(com.google.firebase.messaging.Notification.builder()
                        .setTitle(title).setBody(body).build())
                    .build();
                FirebaseMessaging.getInstance().send(message);
            } catch (Exception e) {
                log.warn("Push failed for device {}: {}", device.getId(), e.getMessage());
            }
        }
    }
}
