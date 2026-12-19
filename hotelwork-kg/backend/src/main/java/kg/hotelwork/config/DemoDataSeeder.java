package kg.hotelwork.config;

import kg.hotelwork.domain.*;
import kg.hotelwork.repo.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.time.temporal.TemporalAdjusters;

/** Creates a demo hotel on first start so the platform can be explored immediately (SEED_DEMO=true). */
@Component
@ConditionalOnProperty(name = "app.seed-demo", havingValue = "true")
public class DemoDataSeeder implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);
    static final String PASSWORD = "Demo12345!";

    private final HotelRepo hotels;
    private final EmployeeRepo employees;
    private final RoomRepo rooms;
    private final ShiftRepo shifts;
    private final TaskRepo tasks;
    private final ReviewRepo reviews;
    private final MaintenanceRepo maintenance;
    private final PasswordEncoder encoder;

    public DemoDataSeeder(HotelRepo hotels, EmployeeRepo employees, RoomRepo rooms, ShiftRepo shifts, TaskRepo tasks,
                          ReviewRepo reviews, MaintenanceRepo maintenance, PasswordEncoder encoder) {
        this.hotels = hotels;
        this.employees = employees;
        this.rooms = rooms;
        this.shifts = shifts;
        this.tasks = tasks;
        this.reviews = reviews;
        this.maintenance = maintenance;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (hotels.count() > 0) return;

        Hotel hotel = new Hotel();
        hotel.setName("Demo Hotel Bishkek");
        hotel.setCity("Bishkek");
        hotel.setPhone("+996 555 000 000");
        hotel = hotels.save(hotel);
        Long h = hotel.getId();

        Employee owner = person(h, "owner@demo.kg", "Aibek", "Toktogulov", Role.OWNER, "Owner", "Management");
        Employee admin = person(h, "admin@demo.kg", "Nurzat", "Sadykova", Role.ADMIN, "Front desk administrator", "Front desk");
        Employee shiftMgr = person(h, "shift@demo.kg", "Bakyt", "Osmonov", Role.SHIFT_MANAGER, "Shift manager", "Operations");
        Employee hkMgr = person(h, "housekeeping@demo.kg", "Gulnara", "Asanova", Role.HOUSEKEEPING_MANAGER, "Head of housekeeping", "Housekeeping");
        Employee maid1 = person(h, "maid1@demo.kg", "Aigul", "Kasymova", Role.EMPLOYEE, "Housekeeper", "Housekeeping");
        Employee maid2 = person(h, "maid2@demo.kg", "Meerim", "Zhunusova", Role.EMPLOYEE, "Housekeeper", "Housekeeping");
        Employee tech = person(h, "tech@demo.kg", "Ermek", "Abdyrakhmanov", Role.EMPLOYEE, "Maintenance technician", "Maintenance");

        String[] types = {"Standard", "Standard", "Deluxe", "Suite"};
        Room first = null;
        for (int floor = 1; floor <= 3; floor++) {
            for (int n = 1; n <= 5; n++) {
                Room r = new Room();
                r.setHotelId(h);
                r.setRoomNumber(String.valueOf(floor * 100 + n));
                r.setFloor(floor);
                r.setRoomType(types[(n - 1) % types.length]);
                r.setAssigneeId(floor % 2 == 0 ? maid2.getId() : maid1.getId());
                r.setStatus(n == 2 ? "DIRTY" : n == 4 ? "CLEAN" : "INSPECTED");
                r.setOccupied(n == 3);
                Room saved = rooms.save(r);
                if (first == null) first = saved;
            }
        }

        LocalDate monday = LocalDate.now(ZoneOffset.UTC).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        Employee[] crew = {maid1, maid2, tech, shiftMgr};
        for (int d = 0; d < 7; d++) {
            for (int i = 0; i < crew.length; i++) {
                Shift s = new Shift();
                s.setHotelId(h);
                s.setEmployeeId(crew[i].getId());
                s.setShiftDate(monday.plusDays(d));
                s.setStartTime(i % 2 == 0 ? LocalTime.of(8, 0) : LocalTime.of(14, 0));
                s.setEndTime(i % 2 == 0 ? LocalTime.of(16, 0) : LocalTime.of(22, 0));
                s.setJobTitle(crew[i].getJobTitle());
                s.setStatus("PUBLISHED");
                shifts.save(s);
            }
        }

        task(h, hkMgr, "Deep clean room 102", "Guests checked out, please refresh linen and bathroom.", "HIGH", maid1, "OPEN");
        task(h, hkMgr, "Restock minibar on floor 2", null, "NORMAL", maid2, "IN_PROGRESS");
        task(h, shiftMgr, "Check lobby air conditioning", "Guests complained it is too warm.", "URGENT", tech, "OPEN");

        MaintenanceRequest m = new MaintenanceRequest();
        m.setHotelId(h);
        m.setTitle("Leaking tap in bathroom");
        m.setDescription("Room 203, slow drip from the basin tap.");
        m.setPriority("NORMAL");
        m.setReportedById(maid2.getId());
        m.setRoomId(first == null ? null : first.getId());
        maintenance.save(m);

        review(h, "Elena", 5, "Spotless room and very friendly staff.");
        review(h, null, 4, "Great location, breakfast could be earlier.");
        review(h, "Daniel", 5, "Would stay again.");

        log.info("Demo data created. Sign in with owner@demo.kg / {}", PASSWORD);
    }

    private Employee person(Long h, String email, String first, String last, Role role, String job, String dept) {
        Employee e = new Employee();
        e.setHotelId(h);
        e.setEmail(email);
        e.setPasswordHash(encoder.encode(PASSWORD));
        e.setFirstName(first);
        e.setLastName(last);
        e.setRole(role);
        e.setJobTitle(job);
        e.setDepartment(dept);
        e.setLocale("ru");
        return employees.save(e);
    }

    private void task(Long h, Employee by, String title, String desc, String priority, Employee to, String status) {
        Task t = new Task();
        t.setHotelId(h);
        t.setCreatedById(by.getId());
        t.setTitle(title);
        t.setDescription(desc);
        t.setPriority(priority);
        t.setAssigneeId(to.getId());
        t.setStatus(status);
        tasks.save(t);
    }

    private void review(Long h, String guest, int rating, String text) {
        Review r = new Review();
        r.setHotelId(h);
        r.setGuestName(guest);
        r.setRating(rating);
        r.setCommentText(text);
        reviews.save(r);
    }
}
