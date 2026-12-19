package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "chat_messages")
@Getter
@Setter
public class ChatMessage extends BaseEntity {
    @Column(nullable = false)
    private Long senderId;
    private Long recipientId; // null = announcement to everyone
    private java.time.Instant readAt;
    @Column(nullable = false, length = 4000)
    private String body;
}
