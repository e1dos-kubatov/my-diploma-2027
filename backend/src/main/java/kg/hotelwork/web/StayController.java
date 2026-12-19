package kg.hotelwork.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.Room;
import kg.hotelwork.domain.Stay;
import kg.hotelwork.domain.Task;
import kg.hotelwork.repo.RoomRepo;
import kg.hotelwork.repo.StayRepo;
import kg.hotelwork.repo.TaskRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.Guard;
import kg.hotelwork.service.NotificationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/stays")
public class StayController {
    private final StayRepo repo;
    private final RoomRepo rooms;
    private final TaskRepo tasks;
    private final NotificationService notifications;

    public StayController(StayRepo repo, RoomRepo rooms, TaskRepo tasks, NotificationService notifications) {
        this.repo = repo;
        this.rooms = rooms;
        this.tasks = tasks;
        this.notifications = notifications;
    }

    public record StayReq(@NotNull Long roomId, @NotBlank String guestName, @NotNull LocalDate checkIn, @NotNull LocalDate checkOut) {}

    @GetMapping
    public List<Stay> list(@AuthenticationPrincipal Employee me) {
        Guard.require(Access.manageStays(me.getRole()) || Access.management(me.getRole()));
        return repo.findByHotelIdOrderByCheckInDesc(me.getHotelId());
    }

    @PostMapping
    @Transactional
    public Stay checkIn(@AuthenticationPrincipal Employee me, @Valid @RequestBody StayReq req) {
        Guard.require(Access.manageStays(me.getRole()));
        if (req.checkOut().isBefore(req.checkIn())) throw Guard.bad("Check-out must be after check-in");
        Room room = Guard.own(rooms.findById(req.roomId()), me);
        if (room.isOccupied()) throw Guard.conflict("Room is already occupied");
        if ("OUT_OF_ORDER".equals(room.getStatus())) throw Guard.conflict("Room is out of order");
        Stay s = new Stay();
        s.setHotelId(me.getHotelId());
        s.setRoomId(room.getId());
        s.setGuestName(req.guestName().trim());
        s.setCheckIn(req.checkIn());
        s.setCheckOut(req.checkOut());
        room.setOccupied(true);
        rooms.save(room);
        return repo.save(s);
    }

    /** Checkout frees the room, marks it dirty and creates a cleaning task for the assigned housekeeper. */
    @PostMapping("/{id}/checkout")
    @Transactional
    public Stay checkout(@AuthenticationPrincipal Employee me, @PathVariable Long id) {
        Guard.require(Access.manageStays(me.getRole()));
        Stay s = Guard.own(repo.findById(id), me);
        if (!"OPEN".equals(s.getStatus())) throw Guard.conflict("Stay is already closed");
        s.setStatus("CLOSED");
        Room room = Guard.own(rooms.findById(s.getRoomId()), me);
        room.setOccupied(false);
        room.setStatus("DIRTY");
        rooms.save(room);

        Task cleaning = new Task();
        cleaning.setHotelId(me.getHotelId());
        cleaning.setCreatedById(me.getId());
        cleaning.setTitle("Clean room " + room.getRoomNumber());
        cleaning.setDescription("Checkout cleaning after " + s.getGuestName());
        cleaning.setRoomId(room.getId());
        cleaning.setAssigneeId(room.getAssigneeId());
        tasks.save(cleaning);
        notifications.notify(me.getHotelId(), room.getAssigneeId(), "Room to clean", "Room {0}", room.getRoomNumber());
        return repo.save(s);
    }

    @PostMapping("/{id}/cancel")
    @Transactional
    public Stay cancel(@AuthenticationPrincipal Employee me, @PathVariable Long id) {
        Guard.require(Access.manageStays(me.getRole()));
        Stay s = Guard.own(repo.findById(id), me);
        if ("OPEN".equals(s.getStatus())) {
            Room room = Guard.own(rooms.findById(s.getRoomId()), me);
            room.setOccupied(false);
            rooms.save(room);
        }
        s.setStatus("CANCELLED");
        return repo.save(s);
    }
}
