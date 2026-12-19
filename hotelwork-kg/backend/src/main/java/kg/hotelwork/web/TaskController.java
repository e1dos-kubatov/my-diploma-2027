package kg.hotelwork.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.Task;
import kg.hotelwork.repo.EmployeeRepo;
import kg.hotelwork.repo.TaskRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.Guard;
import kg.hotelwork.service.NotificationService;
import kg.hotelwork.service.StorageService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private static final Set<String> STATUSES = Set.of("OPEN", "IN_PROGRESS", "DONE", "VERIFIED");
    private static final Set<String> PRIORITIES = Set.of("LOW", "NORMAL", "HIGH", "URGENT");

    private final TaskRepo repo;
    private final EmployeeRepo employees;
    private final NotificationService notifications;
    private final StorageService storage;

    public TaskController(TaskRepo repo, EmployeeRepo employees, NotificationService notifications, StorageService storage) {
        this.repo = repo;
        this.employees = employees;
        this.notifications = notifications;
        this.storage = storage;
    }

    public record TaskReq(@NotBlank String title, String description, String priority, Long assigneeId,
                          Long roomId, LocalDate dueDate) {}
    public record StatusReq(@NotBlank String status) {}

    @GetMapping
    public List<Task> list(@AuthenticationPrincipal Employee me) {
        return repo.findByHotelIdOrderByCreatedAtDesc(me.getHotelId());
    }

    @PostMapping
    public Task create(@AuthenticationPrincipal Employee me, @Valid @RequestBody TaskReq req) {
        Guard.require(Access.manageTasks(me.getRole()));
        Task t = new Task();
        t.setHotelId(me.getHotelId());
        t.setCreatedById(me.getId());
        apply(me, t, req);
        Task saved = repo.save(t);
        if (saved.getAssigneeId() != null) {
            notifications.notify(me.getHotelId(), saved.getAssigneeId(), "New task", "{0}", saved.getTitle());
        }
        return saved;
    }

    @PutMapping("/{id}")
    public Task update(@AuthenticationPrincipal Employee me, @PathVariable Long id, @Valid @RequestBody TaskReq req) {
        Guard.require(Access.manageTasks(me.getRole()));
        Task t = Guard.own(repo.findById(id), me);
        Long before = t.getAssigneeId();
        apply(me, t, req);
        Task saved = repo.save(t);
        if (saved.getAssigneeId() != null && !Objects.equals(before, saved.getAssigneeId())) {
            notifications.notify(me.getHotelId(), saved.getAssigneeId(), "New task", "{0}", saved.getTitle());
        }
        return saved;
    }

    @PatchMapping("/{id}/status")
    public Task status(@AuthenticationPrincipal Employee me, @PathVariable Long id, @Valid @RequestBody StatusReq req) {
        Task t = Guard.own(repo.findById(id), me);
        if (!STATUSES.contains(req.status())) throw Guard.bad("Unknown status");
        boolean manager = Access.manageTasks(me.getRole());
        boolean assignee = Objects.equals(t.getAssigneeId(), me.getId());
        Guard.require(manager || (assignee && !"VERIFIED".equals(req.status())));
        t.setStatus(req.status());
        return repo.save(t);
    }

    @DeleteMapping("/{id}")
    public void delete(@AuthenticationPrincipal Employee me, @PathVariable Long id) {
        Guard.require(Access.manageTasks(me.getRole()));
        Task t = Guard.own(repo.findById(id), me);
        if (t.getPhotoKey() != null) {
            try { storage.delete(t.getPhotoKey()); } catch (Exception ignored) { }
        }
        repo.delete(t);
    }

    @PostMapping(value = "/{id}/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Task uploadPhoto(@AuthenticationPrincipal Employee me, @PathVariable Long id,
                            @RequestParam("file") MultipartFile file) throws IOException {
        Task t = Guard.own(repo.findById(id), me);
        Guard.require(Access.manageTasks(me.getRole()) || Objects.equals(t.getAssigneeId(), me.getId()));
        String type = file.getContentType();
        if (type == null || !type.startsWith("image/")) throw Guard.bad("Only images are allowed");
        String key = "hotel-" + me.getHotelId() + "/tasks/" + t.getId() + "-" + UUID.randomUUID();
        try {
            storage.put(key, file.getBytes(), type);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Object storage is unavailable");
        }
        t.setPhotoKey(key);
        t.setPhotoContentType(type);
        return repo.save(t);
    }

    /** Photos are private: only authenticated members of the same hotel can fetch them. */
    @GetMapping("/{id}/photo")
    public ResponseEntity<byte[]> photo(@AuthenticationPrincipal Employee me, @PathVariable Long id) {
        Task t = Guard.own(repo.findById(id), me);
        if (t.getPhotoKey() == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No photo");
        try {
            return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(t.getPhotoContentType()))
                .header("Cache-Control", "private, max-age=300")
                .body(storage.get(t.getPhotoKey()));
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Object storage is unavailable");
        }
    }

    private void apply(Employee me, Task t, TaskReq req) {
        if (req.assigneeId() != null) Guard.own(employees.findById(req.assigneeId()), me);
        t.setTitle(req.title().trim());
        t.setDescription(req.description());
        t.setPriority(req.priority() != null && PRIORITIES.contains(req.priority()) ? req.priority() : "NORMAL");
        t.setAssigneeId(req.assigneeId());
        t.setRoomId(req.roomId());
        t.setDueDate(req.dueDate());
    }
}
