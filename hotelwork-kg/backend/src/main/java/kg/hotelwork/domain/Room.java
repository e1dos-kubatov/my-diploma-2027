package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "rooms")
@Getter
@Setter
public class Room extends BaseEntity {
    @Column(name = "room_number", nullable = false)
    private String roomNumber;
    private Integer floor;
    private String roomType;
    @Column(nullable = false)
    private String status = "CLEAN";
    private boolean occupied = false;
    private Long assigneeId;
}
