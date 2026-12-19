package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "reviews")
@Getter
@Setter
public class Review extends BaseEntity {
    private String guestName;
    private String roomNumber;
    @Column(nullable = false)
    private int rating;
    @Column(length = 2000)
    private String commentText;
}
