package kg.hotelwork.service;

import kg.hotelwork.domain.BaseEntity;
import kg.hotelwork.domain.Employee;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

public final class Guard {
    private Guard() {}

    /** Returns the entity only if it exists and belongs to the caller's hotel. */
    public static <T extends BaseEntity> T own(Optional<T> found, Employee me) {
        T entity = found.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Not found"));
        if (!entity.getHotelId().equals(me.getHotelId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Not found");
        }
        return entity;
    }

    public static void require(boolean allowed) {
        if (!allowed) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed for your role");
    }

    public static ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    public static ResponseStatusException conflict(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }
}
