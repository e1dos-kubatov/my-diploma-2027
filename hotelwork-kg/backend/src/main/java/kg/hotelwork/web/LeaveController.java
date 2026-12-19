package kg.hotelwork.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.LeaveRequest;
import kg.hotelwork.repo.LeaveRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.AuditService;
import kg.hotelwork.service.Guard;
import kg.hotelwork.service.NotificationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@RestController
@RequestMapping("/api/leave")
public class LeaveController {
    private static final Set<String> TYPES = Set.of("VACATION", "SICK", "UNPAID", "OTHER");

    private final LeaveRepo repo;
    private final NotificationService notifications;
    private final AuditService audit;

    public LeaveController(LeaveRepo repo, NotificationService notifications, AuditService audit) {
        this.repo = repo;
        this.notifications = notifications;
        this.audit = audit;
    }

    public record LeaveReq(String leaveType, @NotNull LocalDate startDate, @NotNull LocalDate endDate, String reason) {}
    public record DecisionReq(boolean approve) {}

    @GetMapping
    public List<LeaveRequest> list(@AuthenticationPrincipal Employee me) {
        return Access.approveLeave(me.getRole())
            ? repo.findByHotelIdOrderByCreatedAtDesc(me.getHotelId())
            : repo.findByHotelIdAndEmployeeIdOrderByCreatedAtDesc(me.getHotelId(), me.getId());
    }

    @PostMapping
    public LeaveRequest request(@AuthenticationPrincipal Employee me, @Valid @RequestBody LeaveReq req) {
        if (req.endDate().isBefore(req.startDate())) throw Guard.bad("End date must not be before start date");
        LeaveRequest l = new LeaveRequest();
        l.setHotelId(me.getHotelId());
        l.setEmployeeId(me.getId());
        l.setLeaveType(req.leaveType() != null && TYPES.contains(req.leaveType()) ? req.leaveType() : "VACATION");
        l.setStartDate(req.startDate());
        l.setEndDate(req.endDate());
        l.setReason(req.reason());
        return repo.save(l);
    }

    @PostMapping("/{id}/decision")
    public LeaveRequest decide(@AuthenticationPrincipal Employee me, @PathVariable Long id, @RequestBody DecisionReq req) {
        Guard.require(Access.approveLeave(me.getRole()));
        LeaveRequest l = Guard.own(repo.findById(id), me);
        if (!"PENDING".equals(l.getStatus())) throw Guard.conflict("Request was already decided");
        l.setStatus(req.approve() ? "APPROVED" : "REJECTED");
        l.setDecidedById(me.getId());
        audit.log(me, req.approve() ? "APPROVE_LEAVE" : "REJECT_LEAVE", "leave", l.getStartDate() + ".." + l.getEndDate());
        notifications.notify(me.getHotelId(), l.getEmployeeId(),
            req.approve() ? "Leave approved" : "Leave rejected", "{0} – {1}", l.getStartDate(), l.getEndDate());
        return repo.save(l);
    }

    @DeleteMapping("/{id}")
    public LeaveRequest cancel(@AuthenticationPrincipal Employee me, @PathVariable Long id) {
        LeaveRequest l = Guard.own(repo.findById(id), me);
        Guard.require(Objects.equals(l.getEmployeeId(), me.getId()));
        if (!"PENDING".equals(l.getStatus())) throw Guard.conflict("Only pending requests can be cancelled");
        l.setStatus("CANCELLED");
        return repo.save(l);
    }
}
