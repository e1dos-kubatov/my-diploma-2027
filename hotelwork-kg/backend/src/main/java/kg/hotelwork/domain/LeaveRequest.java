package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "leave_requests")
@Getter
@Setter
public class LeaveRequest extends BaseEntity {
    @Column(nullable = false)
    private Long employeeId;
    @Column(nullable = false)
    private String leaveType = "VACATION";
    @Column(nullable = false)
    private LocalDate startDate;
    @Column(nullable = false)
    private LocalDate endDate;
    private String reason;
    @Column(nullable = false)
    private String status = "PENDING";
    private Long decidedById;
}
