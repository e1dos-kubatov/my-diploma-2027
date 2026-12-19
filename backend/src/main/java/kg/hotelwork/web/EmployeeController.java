package kg.hotelwork.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.Hotel;
import kg.hotelwork.domain.Role;
import kg.hotelwork.repo.EmployeeRepo;
import kg.hotelwork.repo.HotelRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.AuditService;
import kg.hotelwork.service.EmailService;
import kg.hotelwork.service.Guard;
import kg.hotelwork.service.Msg;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.util.List;
import java.util.Set;

/** The owner (or a shift manager, for ordinary staff) creates employee accounts and hands over e-mail + password. */
@RestController
@RequestMapping("/api/employees")
public class EmployeeController {
    private static final String ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final Set<String> LOCALES = Set.of("ru", "ky", "en");

    private final EmployeeRepo repo;
    private final HotelRepo hotels;
    private final PasswordEncoder encoder;
    private final AuditService audit;
    private final EmailService email;
    private final String baseUrl;

    public EmployeeController(EmployeeRepo repo, HotelRepo hotels, PasswordEncoder encoder, AuditService audit,
                              EmailService email, @Value("${app.base-url:http://localhost:8080}") String baseUrl) {
        this.repo = repo;
        this.hotels = hotels;
        this.encoder = encoder;
        this.audit = audit;
        this.email = email;
        this.baseUrl = baseUrl;
    }

    public record EmployeeReq(@NotBlank @Email String email, String password, @NotBlank String firstName,
                              @NotBlank String lastName, String phone, Role role, String jobTitle,
                              String department, String status, String locale, Boolean sendEmail) {}
    public record ResetReq(String password, Boolean sendEmail) {}
    public record Created(Employee employee, boolean emailSent) {}
    public record Reset(String password, boolean emailSent) {}

    public static String generatePassword() {
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 10; i++) sb.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
        return sb.toString();
    }

    @GetMapping
    public List<Employee> list(@AuthenticationPrincipal Employee me) {
        return repo.findByHotelIdOrderByFirstNameAsc(me.getHotelId());
    }

    @PostMapping
    public Created create(@AuthenticationPrincipal Employee me, @Valid @RequestBody EmployeeReq req) {
        Guard.require(Access.manageEmployees(me.getRole()));
        Role role = req.role() == null ? Role.EMPLOYEE : req.role();
        Guard.require(Access.isOwner(me.getRole()) || role == Role.EMPLOYEE);
        if (req.password() == null || req.password().length() < 8) throw Guard.bad("Password must be at least 8 characters");
        String mail = req.email().trim().toLowerCase();
        if (repo.findByEmailIgnoreCase(mail).isPresent()) throw Guard.conflict("Email is already registered");

        Employee e = new Employee();
        e.setHotelId(me.getHotelId());
        e.setEmail(mail);
        e.setPasswordHash(encoder.encode(req.password()));
        e.setMustChangePassword(true);
        e.setLocale(req.locale() != null && LOCALES.contains(req.locale()) ? req.locale() : me.getLocale());
        apply(e, req, role);
        e = repo.save(e);
        audit.log(me, "CREATE", "employee", mail);
        boolean sent = Boolean.TRUE.equals(req.sendEmail()) && sendCredentials(e, req.password());
        return new Created(e, sent);
    }

    @PutMapping("/{id}")
    public Employee update(@AuthenticationPrincipal Employee me, @PathVariable Long id, @Valid @RequestBody EmployeeReq req) {
        Guard.require(Access.manageEmployees(me.getRole()));
        Employee e = Guard.own(repo.findById(id), me);
        Role role = req.role() == null ? e.getRole() : req.role();
        if (!Access.isOwner(me.getRole())) {
            Guard.require(e.getRole() == Role.EMPLOYEE && role == Role.EMPLOYEE);
        }
        if (e.getId().equals(me.getId()) && role != e.getRole()) throw Guard.bad("You cannot change your own role");
        apply(e, req, role);
        audit.log(me, "UPDATE", "employee", e.getEmail());
        return repo.save(e);
    }

    /** Sets a new temporary password (generated when none is given) and optionally e-mails it. The owner sees it once. */
    @PostMapping("/{id}/reset-password")
    public Reset reset(@AuthenticationPrincipal Employee me, @PathVariable Long id, @RequestBody ResetReq req) {
        Guard.require(Access.manageEmployees(me.getRole()));
        Employee e = Guard.own(repo.findById(id), me);
        if (!Access.isOwner(me.getRole())) Guard.require(e.getRole() == Role.EMPLOYEE);
        String password = req.password() == null || req.password().isBlank() ? generatePassword() : req.password();
        if (password.length() < 8) throw Guard.bad("Password must be at least 8 characters");
        e.setPasswordHash(encoder.encode(password));
        e.setMustChangePassword(true);
        repo.save(e);
        audit.log(me, "RESET_PASSWORD", "employee", e.getEmail());
        boolean sent = Boolean.TRUE.equals(req.sendEmail()) && sendCredentials(e, password);
        return new Reset(password, sent);
    }

    private boolean sendCredentials(Employee e, String password) {
        Hotel hotel = hotels.findById(e.getHotelId()).orElseThrow();
        String lang = e.getLocale();
        String subject = Msg.tl(lang, "Your H-Work account for {0}", hotel.getName());
        String body = Msg.tl(lang,
            "Hello, {0}!\n\nThe owner of {1} created an H-Work account for you.\n\nWebsite: {2}\nEmail: {3}\nPassword: {4}\n\nYou will be asked to choose your own password after the first sign-in.",
            e.getFirstName(), hotel.getName(), baseUrl, e.getEmail(), password);
        return email.send(e.getEmail(), subject, body);
    }

    private void apply(Employee e, EmployeeReq req, Role role) {
        e.setFirstName(req.firstName().trim());
        e.setLastName(req.lastName().trim());
        e.setPhone(req.phone());
        e.setRole(role);
        e.setJobTitle(req.jobTitle());
        e.setDepartment(req.department());
        if (req.status() != null && List.of("ACTIVE", "ON_LEAVE", "INACTIVE").contains(req.status())) {
            e.setStatus(req.status());
        }
    }
}
