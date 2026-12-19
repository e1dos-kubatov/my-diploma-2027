package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "audit_logs")
@Getter
@Setter
public class AuditLog extends BaseEntity {
    private Long actorId;
    @Column(nullable = false)
    private String action;
    private String entity;
    @Column(length = 1000)
    private String details;
}
