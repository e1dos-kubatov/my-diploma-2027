package kg.hotelwork.repo;

import kg.hotelwork.domain.*;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface NotificationRepo extends JpaRepository<AppNotification, Long> {
    List<AppNotification> findTop20ByUserIdOrderByCreatedAtDesc(Long userId);
    @Modifying
    @Query("update AppNotification n set n.readAt = :now where n.userId = :u and n.readAt is null")
    int markAllRead(@Param("u") Long userId, @Param("now") Instant now);
}
