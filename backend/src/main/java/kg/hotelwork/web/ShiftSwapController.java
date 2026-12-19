package kg.hotelwork.web;

import jakarta.validation.constraints.NotNull;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.Shift;
import kg.hotelwork.domain.ShiftSwap;
import kg.hotelwork.repo.EmployeeRepo;
import kg.hotelwork.repo.ShiftRepo;
import kg.hotelwork.repo.ShiftSwapRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.Guard;
import kg.hotelwork.service.NotificationService;
import kg.hotelwork.service.ShiftRules;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

/** Shift swaps: an employee asks to hand a shift to a colleague (or back to the open pool); a manager decides. */
@RestController
@RequestMapping("/api/shift-swaps")
public class ShiftSwapController {
    private final ShiftSwapRepo repo;
    private final ShiftRepo shifts;
    private final EmployeeRepo employees;
    private final ShiftRules rules;
    private final NotificationService notifications;

    public ShiftSwapController(ShiftSwapRepo repo, ShiftRepo shifts, EmployeeRepo employees, ShiftRules rules, NotificationService notifications) {
        this.repo = repo;
        this.shifts = shifts;
        this.employees = employees;
        this.rules = rules;
        this.notifications = notifications;
    }

    public record SwapReq(@NotNull Long shiftId, Long targetEmployeeId, String note) {}
    public record DecisionReq(boolean approve) {}

    @GetMapping
    public List<ShiftSwap> list(@AuthenticationPrincipal Employee me) {
        List<ShiftSwap> all = repo.findByHotelIdOrderByCreatedAtDesc(me.getHotelId());
        if (Access.editSchedule(me.getRole())) return all;
        return all.stream()
            .filter(x -> Objects.equals(x.getRequesterId(), me.getId()) || Objects.equals(x.getTargetEmployeeId(), me.getId()))
            .collect(Collectors.toList());
    }

    @PostMapping
    public ShiftSwap request(@AuthenticationPrincipal Employee me, @RequestBody SwapReq req) {
        Shift shift = Guard.own(shifts.findById(req.shiftId()), me);
        Guard.require(Objects.equals(shift.getEmployeeId(), me.getId()));
        if (req.targetEmployeeId() != null) Guard.own(employees.findById(req.targetEmployeeId()), me);
        ShiftSwap swap = new ShiftSwap();
        swap.setHotelId(me.getHotelId());
        swap.setShiftId(shift.getId());
        swap.setRequesterId(me.getId());
        swap.setTargetEmployeeId(req.targetEmployeeId());
        swap.setNote(req.note());
        ShiftSwap saved = repo.save(swap);
        String who = me.getFirstName() + " " + me.getLastName();
        for (Employee manager : employees.findByHotelIdOrderByFirstNameAsc(me.getHotelId())) {
            if (Access.editSchedule(manager.getRole()) && !manager.getId().equals(me.getId())) {
                notifications.notify(me.getHotelId(), manager.getId(), "Shift swap request", "{0} wants to swap the shift on {1}", who, shift.getShiftDate());
            }
        }
        return saved;
    }

    @PostMapping("/{id}/decision")
    @Transactional
    public ShiftSwap decide(@AuthenticationPrincipal Employee me, @PathVariable Long id, @RequestBody DecisionReq req) {
        Guard.require(Access.editSchedule(me.getRole()));
        ShiftSwap swap = Guard.own(repo.findById(id), me);
        if (!"PENDING".equals(swap.getStatus())) throw Guard.conflict("Request was already decided");
        Shift shift = Guard.own(shifts.findById(swap.getShiftId()), me);
        if (req.approve()) {
            if (swap.getTargetEmployeeId() != null) {
                rules.check(me, swap.getTargetEmployeeId(), shift.getShiftDate(), shift.getStartTime(), shift.getEndTime(), shift.getId());
            }
            shift.setEmployeeId(swap.getTargetEmployeeId());
            shifts.save(shift);
        }
        swap.setStatus(req.approve() ? "APPROVED" : "REJECTED");
        repo.save(swap);
        String title = req.approve() ? "Shift swap approved" : "Shift swap rejected";
        notifications.notify(me.getHotelId(), swap.getRequesterId(), title, "The shift on {0} was changed", shift.getShiftDate());
        if (req.approve()) {
            notifications.notify(me.getHotelId(), swap.getTargetEmployeeId(), title, "The shift on {0} was changed", shift.getShiftDate());
        }
        return swap;
    }

    @DeleteMapping("/{id}")
    public ShiftSwap cancel(@AuthenticationPrincipal Employee me, @PathVariable Long id) {
        ShiftSwap swap = Guard.own(repo.findById(id), me);
        Guard.require(Objects.equals(swap.getRequesterId(), me.getId()));
        if (!"PENDING".equals(swap.getStatus())) throw Guard.conflict("Only pending requests can be cancelled");
        swap.setStatus("CANCELLED");
        return repo.save(swap);
    }
}
