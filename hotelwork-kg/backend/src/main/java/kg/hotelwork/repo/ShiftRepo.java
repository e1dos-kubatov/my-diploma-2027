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

public interface ShiftRepo extends JpaRepository<Shift, Long> {
    List<Shift> findByHotelIdAndShiftDateBetweenOrderByShiftDateAscStartTimeAsc(Long hotelId, LocalDate from, LocalDate to);
    List<Shift> findByHotelIdAndEmployeeIdAndShiftDate(Long hotelId, Long employeeId, LocalDate date);
    List<Shift> findByHotelIdAndEmployeeIdAndShiftDateBetween(Long hotelId, Long employeeId, LocalDate from, LocalDate to);
    long countByHotelIdAndStatus(Long hotelId, String status);
}
