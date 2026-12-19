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

public interface LeaveRepo extends JpaRepository<LeaveRequest, Long> {
    List<LeaveRequest> findByHotelIdOrderByCreatedAtDesc(Long hotelId);
    List<LeaveRequest> findByHotelIdAndEmployeeIdOrderByCreatedAtDesc(Long hotelId, Long employeeId);
    List<LeaveRequest> findByHotelIdAndEmployeeIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(Long hotelId, Long employeeId, String status, LocalDate start, LocalDate end);
}
