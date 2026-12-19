package kg.hotelwork.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "employees")
@Getter
@Setter
public class Employee extends BaseEntity {
    @Column(nullable = false, unique = true)
    private String email;
    @JsonIgnore
    @Column(nullable = false)
    private String passwordHash;
    @Column(nullable = false)
    private String firstName;
    @Column(nullable = false)
    private String lastName;
    private String phone;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role = Role.EMPLOYEE;
    private String jobTitle;
    private String department;
    @Column(nullable = false)
    private String status = "ACTIVE";
    /** UI language of the person: ru | ky | en. Used for notifications and e-mails. */
    private String locale = "ru";
    /** True until the employee replaces the password given by the owner. */
    private Boolean mustChangePassword = false;
}
