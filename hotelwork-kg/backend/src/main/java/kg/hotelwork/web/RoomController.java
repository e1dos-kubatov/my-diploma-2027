package kg.hotelwork.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.Room;
import kg.hotelwork.repo.EmployeeRepo;
import kg.hotelwork.repo.RoomRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.Guard;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {
    private static final Set<String> STATUSES = Set.of("DIRTY", "IN_PROGRESS", "CLEAN", "INSPECTED", "OUT_OF_ORDER");

    private final RoomRepo repo;
    private final EmployeeRepo employees;

    public RoomController(RoomRepo repo, EmployeeRepo employees) {
        this.repo = repo;
        this.employees = employees;
    }

    public record RoomReq(@NotBlank String roomNumber, Integer floor, String roomType, Long assigneeId) {}
    public record StatusReq(@NotBlank String status) {}

    @GetMapping
    public List<Room> list(@AuthenticationPrincipal Employee me) {
        return repo.findByHotelIdOrderByRoomNumberAsc(me.getHotelId());
    }

    @PostMapping
    public Room create(@AuthenticationPrincipal Employee me, @Valid @RequestBody RoomReq req) {
        Guard.require(Access.manageRooms(me.getRole()));
        Room r = new Room();
        r.setHotelId(me.getHotelId());
        apply(me, r, req);
        return repo.save(r);
    }

    @PutMapping("/{id}")
    public Room update(@AuthenticationPrincipal Employee me, @PathVariable Long id, @Valid @RequestBody RoomReq req) {
        Guard.require(Access.manageRooms(me.getRole()) || Access.inspectRooms(me.getRole()));
        Room r = Guard.own(repo.findById(id), me);
        apply(me, r, req);
        return repo.save(r);
    }

    /** Housekeeping staff move rooms DIRTY -> IN_PROGRESS -> CLEAN; inspection / out-of-order need elevated roles. */
    @PatchMapping("/{id}/status")
    public Room status(@AuthenticationPrincipal Employee me, @PathVariable Long id, @Valid @RequestBody StatusReq req) {
        if (!STATUSES.contains(req.status())) throw Guard.bad("Unknown status");
        Room r = Guard.own(repo.findById(id), me);
        boolean elevated = req.status().equals("INSPECTED") || req.status().equals("OUT_OF_ORDER");
        Guard.require(!elevated || Access.inspectRooms(me.getRole()));
        r.setStatus(req.status());
        return repo.save(r);
    }

    @DeleteMapping("/{id}")
    public void delete(@AuthenticationPrincipal Employee me, @PathVariable Long id) {
        Guard.require(Access.manageRooms(me.getRole()));
        repo.delete(Guard.own(repo.findById(id), me));
    }

    private void apply(Employee me, Room r, RoomReq req) {
        if (req.assigneeId() != null) Guard.own(employees.findById(req.assigneeId()), me);
        r.setRoomNumber(req.roomNumber().trim());
        r.setFloor(req.floor());
        r.setRoomType(req.roomType());
        r.setAssigneeId(req.assigneeId());
    }
}
