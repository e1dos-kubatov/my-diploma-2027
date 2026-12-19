package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "notifications")
@Getter
@Setter
public class AppNotification extends BaseEntity {
    @Column(nullable = false)
    private Long userId;
    @Column(nullable = false)
    private String title;
    @Column(length = 1000)
    private String body;
    private Instant readAt;
}
