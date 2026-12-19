package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "device_tokens", uniqueConstraints = @UniqueConstraint(columnNames = "token"))
@Getter
@Setter
public class DeviceToken extends BaseEntity {
    @Column(nullable = false)
    private Long userId;
    @Column(nullable = false, length = 600)
    private String token;
    private String platform;
}
