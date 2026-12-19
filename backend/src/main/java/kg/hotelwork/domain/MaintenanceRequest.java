package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "maintenance_requests")
@Getter
@Setter
public class MaintenanceRequest extends BaseEntity {
    private Long roomId;
    @Column(nullable = false)
    private String title;
    @Column(length = 2000)
    private String description;
    @Column(nullable = false)
    private String priority = "NORMAL";
    @Column(nullable = false)
    private String status = "NEW";
    private Long reportedById;
    private Long assigneeId;
}
