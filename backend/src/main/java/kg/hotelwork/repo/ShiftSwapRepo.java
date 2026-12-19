package kg.hotelwork.repo;

import kg.hotelwork.domain.ShiftSwap;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ShiftSwapRepo extends JpaRepository<ShiftSwap, Long> {
    List<ShiftSwap> findByHotelIdOrderByCreatedAtDesc(Long hotelId);
}
