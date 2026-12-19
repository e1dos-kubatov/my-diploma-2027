package kg.hotelwork.web;

import kg.hotelwork.domain.*;
import kg.hotelwork.repo.*;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.Guard;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

/** Dashboard, reports and audit log. */
@RestController
@RequestMapping("/api")
public class InsightController {
    private final EmployeeRepo employees;
    private final TaskRepo tasks;
    private final RoomRepo rooms;
    private final LeaveRepo leaves;
    private final MaintenanceRepo maintenance;
    private final ReviewRepo reviews;
    private final ShiftRepo shifts;
    private final TimeRepo times;
    private final NotificationRepo notificationRepo;
    private final AuditRepo auditRepo;

    public InsightController(EmployeeRepo employees, TaskRepo tasks, RoomRepo rooms, LeaveRepo leaves,
                             MaintenanceRepo maintenance, ReviewRepo reviews, ShiftRepo shifts, TimeRepo times,
                             NotificationRepo notificationRepo, AuditRepo auditRepo) {
        this.employees = employees;
        this.tasks = tasks;
        this.rooms = rooms;
        this.leaves = leaves;
        this.maintenance = maintenance;
        this.reviews = reviews;
        this.shifts = shifts;
        this.times = times;
        this.notificationRepo = notificationRepo;
        this.auditRepo = auditRepo;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard(@AuthenticationPrincipal Employee me) {
        Long h = me.getHotelId();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("activeStaff", employees.findByHotelIdOrderByFirstNameAsc(h).stream().filter(e -> "ACTIVE".equals(e.getStatus())).count());
        m.put("employeesTotal", employees.findByHotelIdOrderByFirstNameAsc(h).size());
        m.put("publishedShifts", shifts.countByHotelIdAndStatus(h, "PUBLISHED"));
        m.put("reviewsTotal", reviews.findByHotelIdOrderByCreatedAtDesc(h).size());
        m.put("onShiftNow", times.findByHotelIdAndClockOutIsNull(h).size());

        List<Task> allTasks = tasks.findByHotelIdOrderByCreatedAtDesc(h);
        m.put("openTasks", allTasks.stream().filter(t -> !Set.of("DONE", "VERIFIED").contains(t.getStatus())).count());
        m.put("myOpenTasks", allTasks.stream()
            .filter(t -> Objects.equals(t.getAssigneeId(), me.getId()) && !Set.of("DONE", "VERIFIED").contains(t.getStatus())).count());

        List<Room> allRooms = rooms.findByHotelIdOrderByRoomNumberAsc(h);
        m.put("roomsTotal", allRooms.size());
        m.put("roomsOccupied", allRooms.stream().filter(Room::isOccupied).count());
        m.put("roomsByStatus", allRooms.stream().collect(Collectors.groupingBy(Room::getStatus, Collectors.counting())));

        m.put("openMaintenance", maintenance.findByHotelIdOrderByCreatedAtDesc(h).stream()
            .filter(x -> Set.of("NEW", "IN_PROGRESS").contains(x.getStatus())).count());
        m.put("pendingLeave", Access.approveLeave(me.getRole())
            ? leaves.findByHotelIdOrderByCreatedAtDesc(h).stream().filter(l -> "PENDING".equals(l.getStatus())).count() : 0);

        if (Access.viewReviews(me.getRole())) {
            m.put("averageRating", reviews.findByHotelIdOrderByCreatedAtDesc(h).stream().mapToInt(Review::getRating).average().orElse(0));
        }

        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        m.put("myUpcomingShifts", shifts.findByHotelIdAndShiftDateBetweenOrderByShiftDateAscStartTimeAsc(h, today, today.plusDays(14)).stream()
            .filter(s -> Objects.equals(s.getEmployeeId(), me.getId()) && "PUBLISHED".equals(s.getStatus()))
            .limit(5).collect(Collectors.toList()));
        m.put("unreadNotifications", notificationRepo.findTop20ByUserIdOrderByCreatedAtDesc(me.getId()).stream()
            .filter(n -> n.getReadAt() == null).count());
        return m;
    }

    @GetMapping("/reports/summary")
    public Map<String, Object> report(@AuthenticationPrincipal Employee me,
                                      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        Guard.require(Access.viewReports(me.getRole()));
        Long h = me.getHotelId();
        LocalDate end = to != null ? to : LocalDate.now(ZoneOffset.UTC);
        LocalDate start = from != null ? from : end.minusDays(6);

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("from", start);
        m.put("to", end);
        m.put("tasksByStatus", tasks.findByHotelIdOrderByCreatedAtDesc(h).stream()
            .collect(Collectors.groupingBy(Task::getStatus, Collectors.counting())));
        m.put("roomsByStatus", rooms.findByHotelIdOrderByRoomNumberAsc(h).stream()
            .collect(Collectors.groupingBy(Room::getStatus, Collectors.counting())));

        Map<Long, String> names = employees.findByHotelIdOrderByFirstNameAsc(h).stream()
            .collect(Collectors.toMap(Employee::getId, e -> e.getFirstName() + " " + e.getLastName()));
        Instant s = start.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant e = end.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        Map<Long, Long> minutes = new HashMap<>();
        for (TimeEntry t : times.findByHotelIdAndClockInBetweenOrderByClockInDesc(h, s, e)) {
            if (t.getClockOut() == null) continue;
            long worked = Duration.between(t.getClockIn(), t.getClockOut()).toMinutes() - t.getBreakMinutes();
            minutes.merge(t.getEmployeeId(), Math.max(worked, 0), Long::sum);
        }
        List<Map<String, Object>> hours = new ArrayList<>();
        minutes.forEach((id, min) -> hours.add(Map.of("employee", names.getOrDefault(id, "?"), "hours", Math.round(min / 6.0) / 10.0)));
        hours.sort(Comparator.comparing((Map<String, Object> x) -> (Double) x.get("hours")).reversed());
        m.put("hoursByEmployee", hours);

        List<Review> rv = reviews.findByHotelIdOrderByCreatedAtDesc(h);
        Map<Integer, Long> dist = new TreeMap<>();
        for (int i = 1; i <= 5; i++) dist.put(i, 0L);
        rv.forEach(r -> dist.merge(r.getRating(), 1L, Long::sum));
        m.put("ratingDistribution", dist);
        m.put("reviewCount", rv.size());
        m.put("averageRating", rv.stream().mapToInt(Review::getRating).average().orElse(0));
        return m;
    }

    @GetMapping("/audit")
    public List<AuditLog> audit(@AuthenticationPrincipal Employee me) {
        Guard.require(Access.viewAudit(me.getRole()));
        return auditRepo.findTop100ByHotelIdOrderByCreatedAtDesc(me.getHotelId());
    }
}
