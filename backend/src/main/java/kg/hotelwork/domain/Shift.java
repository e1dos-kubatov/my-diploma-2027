package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "shifts")
@Getter
@Setter
public class Shift extends BaseEntity {
    private Long employeeId; // null = open shift
    @Column(nullable = false)
    private LocalDate shiftDate;
    @Column(nullable = false)
    private LocalTime startTime;
    @Column(nullable = false)
    private LocalTime endTime;
    private String jobTitle;
    private String note;
    @Column(nullable = false)
    private String status = "DRAFT";
}
