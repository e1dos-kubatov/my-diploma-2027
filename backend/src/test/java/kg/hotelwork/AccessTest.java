package kg.hotelwork;

import kg.hotelwork.domain.Role;
import kg.hotelwork.service.Access;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AccessTest {

    @Test
    void ownerCanManageEverything() {
        Access.permissions(Role.OWNER).values().forEach(v -> assertTrue(v));
    }

    @Test
    void employeeHasNoManagementPermissions() {
        Access.permissions(Role.EMPLOYEE).values().forEach(v -> assertFalse(v));
    }

    @Test
    void shiftManagerEditsScheduleButNotSettings() {
        assertTrue(Access.editSchedule(Role.SHIFT_MANAGER));
        assertTrue(Access.manageEmployees(Role.SHIFT_MANAGER));
        assertFalse(Access.manageSettings(Role.SHIFT_MANAGER));
        assertFalse(Access.manageRooms(Role.SHIFT_MANAGER));
    }

    @Test
    void frontDeskAdminManagesRoomsAndStays() {
        assertTrue(Access.manageRooms(Role.ADMIN));
        assertTrue(Access.manageStays(Role.ADMIN));
        assertFalse(Access.editSchedule(Role.ADMIN));
    }

    @Test
    void housekeepingManagerInspectsRooms() {
        assertTrue(Access.inspectRooms(Role.HOUSEKEEPING_MANAGER));
        assertFalse(Access.manageRooms(Role.HOUSEKEEPING_MANAGER));
    }
}
