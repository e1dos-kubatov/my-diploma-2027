package kg.hotelwork.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.Hotel;
import kg.hotelwork.domain.Review;
import kg.hotelwork.repo.HotelRepo;
import kg.hotelwork.repo.ReviewRepo;
import kg.hotelwork.service.Access;
import kg.hotelwork.service.AuditService;
import kg.hotelwork.service.Guard;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class HotelController {
    private final HotelRepo hotels;
    private final ReviewRepo reviews;
    private final AuditService audit;

    public HotelController(HotelRepo hotels, ReviewRepo reviews, AuditService audit) {
        this.hotels = hotels;
        this.reviews = reviews;
        this.audit = audit;
    }

    public record HotelReq(@NotBlank String name, String city, String phone, String address, String propertyType) {}
    public record PublicReviewReq(String guestName, int rating, String commentText, String roomNumber) {}

    @GetMapping("/hotel")
    public Hotel hotel(@AuthenticationPrincipal Employee me) {
        return hotels.findById(me.getHotelId()).orElseThrow();
    }

    @PutMapping("/hotel")
    public Hotel update(@AuthenticationPrincipal Employee me, @Valid @RequestBody HotelReq req) {
        Guard.require(Access.manageSettings(me.getRole()));
        Hotel h = hotels.findById(me.getHotelId()).orElseThrow();
        h.setName(req.name().trim());
        h.setCity(req.city());
        h.setPhone(req.phone());
        h.setAddress(req.address());
        h.setPropertyType(req.propertyType());
        audit.log(me, "UPDATE", "hotel", h.getName());
        return hotels.save(h);
    }

    @PostMapping("/hotel/review-link/rotate")
    public Hotel rotate(@AuthenticationPrincipal Employee me) {
        Guard.require(Access.manageSettings(me.getRole()));
        Hotel h = hotels.findById(me.getHotelId()).orElseThrow();
        h.setReviewToken(UUID.randomUUID().toString().replace("-", ""));
        audit.log(me, "ROTATE_REVIEW_LINK", "hotel", null);
        return hotels.save(h);
    }

    // ---- guest reviews (public link) ----
    @GetMapping("/public/review/{token}")
    public Map<String, String> publicHotel(@PathVariable String token) {
        Hotel h = hotels.findByReviewToken(token)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Review link not found"));
        return Map.of("hotelName", h.getName());
    }

    @PostMapping("/public/review/{token}")
    public Map<String, Boolean> submit(@PathVariable String token, @RequestBody PublicReviewReq req) {
        Hotel h = hotels.findByReviewToken(token)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Review link not found"));
        if (req.rating() < 1 || req.rating() > 5) throw Guard.bad("Rating must be between 1 and 5");
        Review r = new Review();
        r.setHotelId(h.getId());
        r.setGuestName(req.guestName() == null || req.guestName().isBlank() ? null : req.guestName().trim());
        r.setRating(req.rating());
        r.setCommentText(req.commentText());
        r.setRoomNumber(req.roomNumber() == null || req.roomNumber().isBlank() ? null : req.roomNumber().trim());
        reviews.save(r);
        return Map.of("ok", true);
    }

    @GetMapping("/reviews")
    public List<Review> reviews(@AuthenticationPrincipal Employee me) {
        Guard.require(Access.viewReviews(me.getRole()));
        return reviews.findByHotelIdOrderByCreatedAtDesc(me.getHotelId());
    }
}
