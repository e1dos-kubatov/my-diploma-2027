package kg.hotelwork.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.MaintenanceRequest;
import kg.hotelwork.repo.EmployeeRepo;
import kg.hotelwork.repo.MaintenanceRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.Guard;
import kg.hotelwork.service.NotificationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;
import java.util.Set;

@RestController
@RequestMapping("/api/maintenance")
public class MaintenanceController {
    private static final Set<String> STATUSES = Set.of("NEW", "IN_PROGRESS", "RESOLVED", "CLOSED");
    private static final Set<String> PRIORITIES = Set.of("LOW", "NORMAL", "HIGH", "URGENT");

    private final MaintenanceRepo repo;
    private final EmployeeRepo employees;
    private final NotificationService notifications;

    public MaintenanceController(MaintenanceRepo repo, EmployeeRepo employees, NotificationService notifications) {
        this.repo = repo;
        this.employees = employees;
        this.notifications = notifications;
    }

    public record CreateReq(Long roomId, @NotBlank String title, String description, String priority) {}
    public record UpdateReq(String status, Long assigneeId) {}

    @GetMapping
    public List<MaintenanceRequest> list(@AuthenticationPrincipal Employee me) {
        return repo.findByHotelIdOrderByCreatedAtDesc(me.getHotelId());
    }

    @PostMapping
    public MaintenanceRequest create(@AuthenticationPrincipal Employee me, @Valid @RequestBody CreateReq req) {
        MaintenanceRequest m = new MaintenanceRequest();
        m.setHotelId(me.getHotelId());
        m.setReportedById(me.getId());
        m.setRoomId(req.roomId());
        m.setTitle(req.title().trim());
        m.setDescription(req.description());
        m.setPriority(req.priority() != null && PRIORITIES.contains(req.priority()) ? req.priority() : "NORMAL");
        return repo.save(m);
    }

    @PatchMapping("/{id}")
    public MaintenanceRequest update(@AuthenticationPrincipal Employee me, @PathVariable Long id, @RequestBody UpdateReq req) {
        MaintenanceRequest m = Guard.own(repo.findById(id), me);
        boolean manager = Access.manageMaintenance(me.getRole());
        Guard.require(manager || Objects.equals(m.getAssigneeId(), me.getId()));
        if (req.status() != null) {
            if (!STATUSES.contains(req.status())) throw Guard.bad("Unknown status");
            m.setStatus(req.status());
        }
        if (manager && req.assigneeId() != null && !Objects.equals(req.assigneeId(), m.getAssigneeId())) {
            Guard.own(employees.findById(req.assigneeId()), me);
            m.setAssigneeId(req.assigneeId());
            notifications.notify(me.getHotelId(), req.assigneeId(), "Maintenance request", "{0}", m.getTitle());
        }
        return repo.save(m);
    }
}
