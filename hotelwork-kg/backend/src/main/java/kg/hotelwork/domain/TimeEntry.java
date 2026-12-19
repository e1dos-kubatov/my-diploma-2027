package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "time_entries")
@Getter
@Setter
public class TimeEntry extends BaseEntity {
    @Column(nullable = false)
    private Long employeeId;
    @Column(nullable = false)
    private Instant clockIn;
    private Instant clockOut;
    private Instant breakStartedAt;
    private int breakMinutes = 0;
    @Column(nullable = false)
    private String status = "OPEN"; // OPEN -> SUBMITTED -> APPROVED
}
