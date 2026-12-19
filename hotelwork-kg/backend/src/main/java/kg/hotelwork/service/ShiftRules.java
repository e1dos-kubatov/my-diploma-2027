package kg.hotelwork.service;

import kg.hotelwork.domain.Employee;
import kg.hotelwork.domain.Shift;
import kg.hotelwork.repo.EmployeeRepo;
import kg.hotelwork.repo.LeaveRepo;
import kg.hotelwork.repo.ShiftRepo;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;

/** Scheduling rules shared by the schedule, claim and swap endpoints. */
@Service
public class ShiftRules {
    private final ShiftRepo shifts;
    private final LeaveRepo leaves;
    private final EmployeeRepo employees;

    public ShiftRules(ShiftRepo shifts, LeaveRepo leaves, EmployeeRepo employees) {
        this.shifts = shifts;
        this.leaves = leaves;
        this.employees = employees;
    }

    private static long abs(LocalDate d, LocalTime t) {
        return d.toEpochDay() * 1440L + t.toSecondOfDay() / 60;
    }

    /** Throws 409 when the employee is on approved leave or already has an overlapping shift (overnight shifts included). */
    public void check(Employee me, Long employeeId, LocalDate date, LocalTime start, LocalTime end, Long ignoreShiftId) {
        if (employeeId == null) return;
        Employee target = Guard.own(employees.findById(employeeId), me);
        if (!leaves.findByHotelIdAndEmployeeIdAndStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(
                me.getHotelId(), target.getId(), "APPROVED", date, date).isEmpty()) {
            throw Guard.conflict("Employee is on approved leave on that day");
        }
        long s = abs(date, start);
        long e = abs(date, end) + (end.isAfter(start) ? 0 : 1440);
        for (Shift o : shifts.findByHotelIdAndEmployeeIdAndShiftDateBetween(me.getHotelId(), target.getId(), date.minusDays(1), date.plusDays(1))) {
            if (o.getId().equals(ignoreShiftId)) continue;
            long os = abs(o.getShiftDate(), o.getStartTime());
            long oe = abs(o.getShiftDate(), o.getEndTime()) + (o.getEndTime().isAfter(o.getStartTime()) ? 0 : 1440);
            if (s < oe && e > os) throw Guard.conflict("This employee already has an overlapping shift on that day");
        }
    }
}
