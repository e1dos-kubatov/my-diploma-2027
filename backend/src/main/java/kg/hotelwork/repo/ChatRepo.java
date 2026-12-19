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

public interface ChatRepo extends JpaRepository<ChatMessage, Long> {
    @Query("select m from ChatMessage m where m.hotelId = :h and (m.recipientId is null or m.recipientId = :u or m.senderId = :u) order by m.createdAt desc")
    List<ChatMessage> visible(@Param("h") Long hotelId, @Param("u") Long userId, Pageable page);
}
