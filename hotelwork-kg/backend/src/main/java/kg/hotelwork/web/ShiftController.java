package kg.hotelwork.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.Shift;
import kg.hotelwork.repo.EmployeeRepo;
import kg.hotelwork.repo.ShiftRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.AuditService;
import kg.hotelwork.service.Guard;
import kg.hotelwork.service.NotificationService;
import kg.hotelwork.service.ShiftRules;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/shifts")
public class ShiftController {
    private static final DateTimeFormatter ICS = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss");

    private final ShiftRepo repo;
    private final EmployeeRepo employees;
    private final ShiftRules rules;
    private final NotificationService notifications;
    private final AuditService audit;

    public ShiftController(ShiftRepo repo, EmployeeRepo employees, ShiftRules rules, NotificationService notifications, AuditService audit) {
        this.repo = repo;
        this.employees = employees;
        this.rules = rules;
        this.notifications = notifications;
        this.audit = audit;
    }

    public record ShiftReq(Long employeeId, @NotNull LocalDate shiftDate, @NotNull LocalTime startTime,
                           @NotNull LocalTime endTime, String jobTitle, String note) {}

    @GetMapping
    public List<Shift> list(@AuthenticationPrincipal Employee me,
                            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        List<Shift> all = repo.findByHotelIdAndShiftDateBetweenOrderByShiftDateAscStartTimeAsc(me.getHotelId(), from, to);
        if (Access.editSchedule(me.getRole())) return all;
        return all.stream()
            .filter(s -> "PUBLISHED".equals(s.getStatus()) || Objects.equals(s.getEmployeeId(), me.getId()))
            .collect(Collectors.toList());
    }

    @PostMapping
    public Shift create(@AuthenticationPrincipal Employee me, @Valid @RequestBody ShiftReq req) {
        Guard.require(Access.editSchedule(me.getRole()));
        Shift s = new Shift();
        s.setHotelId(me.getHotelId());
        apply(me, s, req);
        return repo.save(s);
    }

    @PutMapping("/{id}")
    public Shift update(@AuthenticationPrincipal Employee me, @PathVariable Long id, @Valid @RequestBody ShiftReq req) {
        Guard.require(Access.editSchedule(me.getRole()));
        Shift s = Guard.own(repo.findById(id), me);
        apply(me, s, req);
        return repo.save(s);
    }

    @DeleteMapping("/{id}")
    public void delete(@AuthenticationPrincipal Employee me, @PathVariable Long id) {
        Guard.require(Access.editSchedule(me.getRole()));
        repo.delete(Guard.own(repo.findById(id), me));
    }

    /** Weekly planner: creates many draft shifts at once. Conflicting rows are skipped and counted. */
    @PostMapping("/bulk")
    @Transactional
    public Map<String, Integer> bulk(@AuthenticationPrincipal Employee me, @RequestBody List<ShiftReq> rows) {
        Guard.require(Access.editSchedule(me.getRole()));
        if (rows.size() > 500) throw Guard.bad("Too many rooms");
        int created = 0, skipped = 0;
        for (ShiftReq r : rows) {
            if (r == null || r.shiftDate() == null || r.startTime() == null || r.endTime() == null) { skipped++; continue; }
            try {
                Shift s = new Shift();
                s.setHotelId(me.getHotelId());
                apply(me, s, r);
                repo.save(s);
                created++;
            } catch (ResponseStatusException e) {
                skipped++;
            }
        }
        audit.log(me, "PLAN_WEEK", "shift", created + " created, " + skipped + " skipped");
        return Map.of("created", created, "skipped", skipped);
    }

    /** Copies every shift of one week to another week as drafts (conflicts are skipped). */
    @PostMapping("/copy")
    @Transactional
    public Map<String, Integer> copy(@AuthenticationPrincipal Employee me,
                                     @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromStart,
                                     @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toStart) {
        Guard.require(Access.editSchedule(me.getRole()));
        long offset = toStart.toEpochDay() - fromStart.toEpochDay();
        if (offset == 0) throw Guard.bad("Validation failed");
        int created = 0, skipped = 0;
        for (Shift src : repo.findByHotelIdAndShiftDateBetweenOrderByShiftDateAscStartTimeAsc(me.getHotelId(), fromStart, fromStart.plusDays(6))) {
            try {
                Shift s = new Shift();
                s.setHotelId(me.getHotelId());
                apply(me, s, new ShiftReq(src.getEmployeeId(), src.getShiftDate().plusDays(offset), src.getStartTime(),
                    src.getEndTime(), src.getJobTitle(), src.getNote()));
                repo.save(s);
                created++;
            } catch (ResponseStatusException e) {
                skipped++;
            }
        }
        audit.log(me, "COPY_WEEK", "shift", fromStart + " -> " + toStart);
        return Map.of("created", created, "skipped", skipped);
    }

    @PostMapping("/publish")
    @Transactional
    public Map<String, Integer> publish(@AuthenticationPrincipal Employee me,
                                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        Guard.require(Access.editSchedule(me.getRole()));
        List<Shift> drafts = repo.findByHotelIdAndShiftDateBetweenOrderByShiftDateAscStartTimeAsc(me.getHotelId(), from, to)
            .stream().filter(s -> "DRAFT".equals(s.getStatus())).collect(Collectors.toList());
        Set<Long> notify = drafts.stream().map(Shift::getEmployeeId).filter(Objects::nonNull).collect(Collectors.toSet());
        drafts.forEach(s -> s.setStatus("PUBLISHED"));
        repo.saveAll(drafts);
        notify.forEach(uid -> notifications.notify(me.getHotelId(), uid, "Schedule published",
            "Your shifts for {0} – {1} are available.", from, to));
        audit.log(me, "PUBLISH_SCHEDULE", "shift", from + ".." + to + " (" + drafts.size() + " shifts)");
        return Map.of("published", drafts.size());
    }

    /** An employee takes an open (unassigned) published shift. */
    @PostMapping("/{id}/claim")
    public Shift claim(@AuthenticationPrincipal Employee me, @PathVariable Long id) {
        Shift s = Guard.own(repo.findById(id), me);
        if (s.getEmployeeId() != null) throw Guard.conflict("Shift is already assigned");
        Guard.require("PUBLISHED".equals(s.getStatus()) || Access.editSchedule(me.getRole()));
        rules.check(me, me.getId(), s.getShiftDate(), s.getStartTime(), s.getEndTime(), s.getId());
        s.setEmployeeId(me.getId());
        return repo.save(s);
    }

    /** iCalendar file with my published shifts: opens in Google Calendar, Apple Calendar and Outlook. */
    @GetMapping("/ics")
    public ResponseEntity<byte[]> ics(@AuthenticationPrincipal Employee me,
                                      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        StringBuilder sb = new StringBuilder("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//H-Work//Shifts//EN\r\nCALSCALE:GREGORIAN\r\n");
        for (Shift s : repo.findByHotelIdAndEmployeeIdAndShiftDateBetween(me.getHotelId(), me.getId(), from, to)) {
            if (!"PUBLISHED".equals(s.getStatus())) continue;
            LocalDateTime start = LocalDateTime.of(s.getShiftDate(), s.getStartTime());
            LocalDateTime end = LocalDateTime.of(s.getShiftDate(), s.getEndTime());
            if (!s.getEndTime().isAfter(s.getStartTime())) end = end.plusDays(1);
            sb.append("BEGIN:VEVENT\r\n")
              .append("UID:shift-").append(s.getId()).append("@hwork\r\n")
              .append("DTSTAMP:").append(LocalDateTime.now().format(ICS)).append("\r\n")
              .append("DTSTART:").append(start.format(ICS)).append("\r\n")
              .append("DTEND:").append(end.format(ICS)).append("\r\n")
              .append("SUMMARY:H-Work: ").append(s.getJobTitle() == null ? "Shift" : s.getJobTitle().replace(",", " ")).append("\r\n")
              .append("END:VEVENT\r\n");
        }
        sb.append("END:VCALENDAR\r\n");
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"shifts.ics\"")
            .contentType(MediaType.parseMediaType("text/calendar;charset=UTF-8"))
            .body(sb.toString().getBytes(StandardCharsets.UTF_8));
    }

    private void apply(Employee me, Shift s, ShiftReq req) {
        if (req.employeeId() != null) Guard.own(employees.findById(req.employeeId()), me);
        rules.check(me, req.employeeId(), req.shiftDate(), req.startTime(), req.endTime(), s.getId());
        s.setEmployeeId(req.employeeId());
        s.setShiftDate(req.shiftDate());
        s.setStartTime(req.startTime());
        s.setEndTime(req.endTime());
        s.setJobTitle(req.jobTitle());
        s.setNote(req.note());
        if (s.getStatus() == null) s.setStatus("DRAFT");
    }
}
