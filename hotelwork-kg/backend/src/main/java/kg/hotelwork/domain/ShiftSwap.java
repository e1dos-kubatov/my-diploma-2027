package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "shift_swaps")
@Getter
@Setter
public class ShiftSwap extends BaseEntity {
    @Column(nullable = false)
    private Long shiftId;
    @Column(nullable = false)
    private Long requesterId;
    private Long targetEmployeeId; // null = give the shift back as an open shift
    private String note;
    @Column(nullable = false)
    private String status = "PENDING"; // PENDING -> APPROVED | REJECTED | CANCELLED
}
