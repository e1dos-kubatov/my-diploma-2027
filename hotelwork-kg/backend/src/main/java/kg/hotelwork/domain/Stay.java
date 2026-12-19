package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "stays")
@Getter
@Setter
public class Stay extends BaseEntity {
    @Column(nullable = false)
    private Long roomId;
    @Column(nullable = false)
    private String guestName;
    @Column(nullable = false)
    private LocalDate checkIn;
    @Column(nullable = false)
    private LocalDate checkOut;
    @Column(nullable = false)
    private String status = "OPEN";
}
