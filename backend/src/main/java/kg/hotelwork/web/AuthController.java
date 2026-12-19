package kg.hotelwork.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import kg.hotelwork.config.JwtService;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.Hotel;
import kg.hotelwork.domain.Role;
import kg.hotelwork.domain.Room;
import kg.hotelwork.repo.EmployeeRepo;
import kg.hotelwork.repo.HotelRepo;
import kg.hotelwork.repo.RoomRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.EmailService;
import kg.hotelwork.service.Guard;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Authentication. Only a hotel owner can register (this creates the hotel and its rooms).
 * Employees never register themselves: the owner creates their accounts.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final String[] ROOM_TYPES = {"Standard", "Standard", "Deluxe", "Twin"};
    private static final Set<String> LOCALES = Set.of("ru", "ky", "en");

    private final EmployeeRepo employees;
    private final HotelRepo hotels;
    private final RoomRepo rooms;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final EmailService email;
    private final String googleClientId;

    public AuthController(EmployeeRepo employees, HotelRepo hotels, RoomRepo rooms, PasswordEncoder encoder, JwtService jwt,
                          EmailService email, @Value("${app.google-client-id:}") String googleClientId) {
        this.employees = employees;
        this.hotels = hotels;
        this.rooms = rooms;
        this.encoder = encoder;
        this.jwt = jwt;
        this.email = email;
        this.googleClientId = googleClientId;
    }

    public record RegisterReq(@NotBlank String hotelName, String propertyType, String address, String city, String phone,
                              @NotBlank String firstName, @NotBlank String lastName,
                              @NotBlank @Email String email, @NotBlank @Size(min = 8, message = "min 8 characters") String password,
                              @NotEmpty List<Integer> roomsPerFloor, String locale) {}
    public record LoginReq(@NotBlank String email, @NotBlank String password) {}
    public record GoogleReq(@NotBlank String credential) {}
    public record PasswordReq(@NotBlank String currentPassword, @NotBlank String newPassword) {}
    public record LocaleReq(@NotBlank String locale) {}
    public record AuthRes(String token, Employee user) {}
    public record MeRes(Employee user, Hotel hotel, Map<String, Boolean> permissions) {}

    @GetMapping("/config")
    public Map<String, Object> config() {
        return Map.of("googleClientId", googleClientId == null ? "" : googleClientId, "emailEnabled", email.enabled());
    }

    @PostMapping("/register")
    @Transactional
    public AuthRes register(@Valid @RequestBody RegisterReq req) {
        String mail = req.email().trim().toLowerCase();
        if (employees.findByEmailIgnoreCase(mail).isPresent()) throw Guard.conflict("Email is already registered");
        List<Integer> plan = req.roomsPerFloor();
        int total = 0;
        for (int n : plan) {
            if (n < 0 || n > 99) throw Guard.bad("Too many rooms");
            total += n;
        }
        if (total < 1) throw Guard.bad("Add at least one floor with rooms");
        if (plan.size() > 60 || total > 1500) throw Guard.bad("Too many rooms");

        String locale = req.locale() != null && LOCALES.contains(req.locale()) ? req.locale() : "ru";
        Hotel hotel = new Hotel();
        hotel.setName(req.hotelName().trim());
        hotel.setPropertyType(req.propertyType());
        hotel.setAddress(req.address());
        hotel.setCity(req.city());
        hotel.setPhone(req.phone());
        hotel = hotels.save(hotel);

        Employee owner = new Employee();
        owner.setHotelId(hotel.getId());
        owner.setEmail(mail);
        owner.setPasswordHash(encoder.encode(req.password()));
        owner.setFirstName(req.firstName().trim());
        owner.setLastName(req.lastName().trim());
        owner.setRole(Role.OWNER);
        owner.setJobTitle("Owner");
        owner.setLocale(locale);
        owner = employees.save(owner);

        // Rooms are numbered by floor: floor 1 -> 101, 102 ...; floor 2 -> 201, 202 ...
        List<Room> created = new ArrayList<>();
        for (int i = 0; i < plan.size(); i++) {
            int floor = i + 1;
            for (int j = 1; j <= plan.get(i); j++) {
                Room r = new Room();
                r.setHotelId(hotel.getId());
                r.setRoomNumber(String.valueOf(floor * 100 + j));
                r.setFloor(floor);
                r.setRoomType(ROOM_TYPES[(j - 1) % ROOM_TYPES.length]);
                r.setStatus("INSPECTED");
                created.add(r);
            }
        }
        rooms.saveAll(created);
        return new AuthRes(jwt.create(owner.getId(), hotel.getId()), owner);
    }

    @PostMapping("/login")
    public AuthRes login(@Valid @RequestBody LoginReq req) {
        Employee e = employees.findByEmailIgnoreCase(req.email().trim())
            .filter(u -> encoder.matches(req.password(), u.getPasswordHash()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong email or password"));
        if ("INACTIVE".equals(e.getStatus())) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is deactivated");
        return new AuthRes(jwt.create(e.getId(), e.getHotelId()), e);
    }

    /** Google sign-in works only for people whose e-mail the owner already added as an employee. */
    @PostMapping("/google")
    public AuthRes google(@Valid @RequestBody GoogleReq req) {
        if (googleClientId == null || googleClientId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Google sign-in is not configured");
        }
        Map<?, ?> info;
        try {
            info = RestClient.create().get()
                .uri("https://oauth2.googleapis.com/tokeninfo?id_token={t}", req.credential())
                .retrieve().body(Map.class);
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google sign-in failed");
        }
        if (info == null || !googleClientId.equals(String.valueOf(info.get("aud")))
            || !"true".equals(String.valueOf(info.get("email_verified")))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Google sign-in failed");
        }
        String mail = String.valueOf(info.get("email")).toLowerCase();
        Employee e = employees.findByEmailIgnoreCase(mail).orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN,
            "This Google account is not linked to any employee. Ask the hotel owner to create your account."));
        if ("INACTIVE".equals(e.getStatus())) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is deactivated");
        return new AuthRes(jwt.create(e.getId(), e.getHotelId()), e);
    }

    @GetMapping("/me")
    public MeRes me(@AuthenticationPrincipal Employee me) {
        if (me == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        Hotel hotel = hotels.findById(me.getHotelId()).orElseThrow();
        return new MeRes(me, hotel, Access.permissions(me.getRole()));
    }

    @PostMapping("/change-password")
    public Employee changePassword(@AuthenticationPrincipal Employee me, @Valid @RequestBody PasswordReq req) {
        if (me == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        if (!encoder.matches(req.currentPassword(), me.getPasswordHash())) throw Guard.bad("Wrong current password");
        if (req.newPassword().length() < 8) throw Guard.bad("Password must be at least 8 characters");
        me.setPasswordHash(encoder.encode(req.newPassword()));
        me.setMustChangePassword(false);
        return employees.save(me);
    }

    @PutMapping("/locale")
    public Map<String, String> locale(@AuthenticationPrincipal Employee me, @Valid @RequestBody LocaleReq req) {
        if (me == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        if (LOCALES.contains(req.locale())) {
            me.setLocale(req.locale());
            employees.save(me);
        }
        return Map.of("locale", me.getLocale());
    }
}
