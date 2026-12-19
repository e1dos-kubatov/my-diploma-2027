package kg.hotelwork.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "tasks")
@Getter
@Setter
public class Task extends BaseEntity {
    @Column(nullable = false)
    private String title;
    @Column(length = 2000)
    private String description;
    @Column(nullable = false)
    private String priority = "NORMAL";
    @Column(nullable = false)
    private String status = "OPEN";
    private Long assigneeId;
    private Long createdById;
    private Long roomId;
    private LocalDate dueDate;
    @JsonIgnore
    private String photoKey;
    @JsonIgnore
    private String photoContentType;

    @JsonIgnore(false)
    public boolean isHasPhoto() { return photoKey != null; }
}
