package kg.hotelwork.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "hotels")
@Getter
@Setter
public class Hotel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String name;
    private String city;
    private String phone;
    private String address;
    private String propertyType;
    @Column(nullable = false, unique = true)
    private String reviewToken = UUID.randomUUID().toString().replace("-", "");
    private Instant createdAt = Instant.now();
}
