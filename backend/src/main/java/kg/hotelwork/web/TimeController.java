package kg.hotelwork.web;

import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.TimeEntry;
import kg.hotelwork.repo.TimeRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.Guard;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;

@RestController
@RequestMapping("/api/time")
public class TimeController {
    private final TimeRepo repo;

    public TimeController(TimeRepo repo) { this.repo = repo; }

    @GetMapping("/current")
    public ResponseEntity<TimeEntry> current(@AuthenticationPrincipal Employee me) {
        return repo.findFirstByHotelIdAndEmployeeIdAndClockOutIsNull(me.getHotelId(), me.getId())
            .map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PostMapping("/clock-in")
    public TimeEntry clockIn(@AuthenticationPrincipal Employee me) {
        if (repo.findFirstByHotelIdAndEmployeeIdAndClockOutIsNull(me.getHotelId(), me.getId()).isPresent()) {
            throw Guard.conflict("You are already clocked in");
        }
        TimeEntry t = new TimeEntry();
        t.setHotelId(me.getHotelId());
        t.setEmployeeId(me.getId());
        t.setClockIn(Instant.now());
        return repo.save(t);
    }

    @PostMapping("/clock-out")
    public TimeEntry clockOut(@AuthenticationPrincipal Employee me) {
        TimeEntry t = open(me);
        endBreak(t);
        t.setClockOut(Instant.now());
        t.setStatus("SUBMITTED");
        return repo.save(t);
    }

    @PostMapping("/break/start")
    public TimeEntry breakStart(@AuthenticationPrincipal Employee me) {
        TimeEntry t = open(me);
        if (t.getBreakStartedAt() != null) throw Guard.conflict("Break already started");
        t.setBreakStartedAt(Instant.now());
        return repo.save(t);
    }

    @PostMapping("/break/end")
    public TimeEntry breakEnd(@AuthenticationPrincipal Employee me) {
        TimeEntry t = open(me);
        if (t.getBreakStartedAt() == null) throw Guard.conflict("No break in progress");
        endBreak(t);
        return repo.save(t);
    }

    /** Managers see everyone's entries; other roles only their own. */
    @GetMapping
    public List<TimeEntry> list(@AuthenticationPrincipal Employee me,
                                @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
                                @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        Instant start = from.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant end = to.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        return Access.approveTimesheets(me.getRole())
            ? repo.findByHotelIdAndClockInBetweenOrderByClockInDesc(me.getHotelId(), start, end)
            : repo.findByHotelIdAndEmployeeIdAndClockInBetweenOrderByClockInDesc(me.getHotelId(), me.getId(), start, end);
    }

    @PostMapping("/{id}/approve")
    public TimeEntry approve(@AuthenticationPrincipal Employee me, @PathVariable Long id) {
        Guard.require(Access.approveTimesheets(me.getRole()));
        TimeEntry t = Guard.own(repo.findById(id), me);
        if (t.getClockOut() == null) throw Guard.conflict("Shift is still open");
        t.setStatus("APPROVED");
        return repo.save(t);
    }

    private TimeEntry open(Employee me) {
        return repo.findFirstByHotelIdAndEmployeeIdAndClockOutIsNull(me.getHotelId(), me.getId())
            .orElseThrow(() -> Guard.conflict("You are not clocked in"));
    }

    private void endBreak(TimeEntry t) {
        if (t.getBreakStartedAt() != null) {
            t.setBreakMinutes(t.getBreakMinutes() + (int) Duration.between(t.getBreakStartedAt(), Instant.now()).toMinutes());
            t.setBreakStartedAt(null);
        }
    }
}
