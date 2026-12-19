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

public interface TimeRepo extends JpaRepository<TimeEntry, Long> {
    Optional<TimeEntry> findFirstByHotelIdAndEmployeeIdAndClockOutIsNull(Long hotelId, Long employeeId);
    List<TimeEntry> findByHotelIdAndClockOutIsNull(Long hotelId);
    List<TimeEntry> findByHotelIdAndClockInBetweenOrderByClockInDesc(Long hotelId, Instant from, Instant to);
    List<TimeEntry> findByHotelIdAndEmployeeIdAndClockInBetweenOrderByClockInDesc(Long hotelId, Long employeeId, Instant from, Instant to);
}
