package kg.hotelwork.service;

import kg.hotelwork.domain.Role;

import java.util.LinkedHashMap;
import java.util.Map;

/** Role-based permission rules (the Java equivalent of the original permissions.ts). */
public final class Access {
    private Access() {}

    public static boolean isOwner(Role r) { return r == Role.OWNER; }

    public static boolean management(Role r) {
        return r == Role.OWNER || r == Role.ADMIN || r == Role.HOUSEKEEPING_MANAGER || r == Role.SHIFT_MANAGER;
    }
    public static boolean manageSettings(Role r) { return isOwner(r); }
    public static boolean viewAudit(Role r) { return isOwner(r); }
    public static boolean manageEmployees(Role r) { return isOwner(r) || r == Role.SHIFT_MANAGER; }
    public static boolean editSchedule(Role r) { return isOwner(r) || r == Role.SHIFT_MANAGER || r == Role.HOUSEKEEPING_MANAGER; }
    public static boolean approveLeave(Role r) { return editSchedule(r); }
    public static boolean approveTimesheets(Role r) { return editSchedule(r); }
    public static boolean manageRooms(Role r) { return isOwner(r) || r == Role.ADMIN; }
    public static boolean inspectRooms(Role r) { return isOwner(r) || r == Role.ADMIN || r == Role.HOUSEKEEPING_MANAGER; }
    public static boolean manageStays(Role r) { return isOwner(r) || r == Role.ADMIN; }
    public static boolean manageTasks(Role r) { return management(r); }
    public static boolean manageMaintenance(Role r) { return management(r); }
    public static boolean viewReports(Role r) { return management(r); }
    public static boolean viewReviews(Role r) { return management(r); }
    public static boolean broadcast(Role r) { return management(r); }

    public static Map<String, Boolean> permissions(Role r) {
        Map<String, Boolean> m = new LinkedHashMap<>();
        m.put("manageSettings", manageSettings(r));
        m.put("viewAudit", viewAudit(r));
        m.put("manageEmployees", manageEmployees(r));
        m.put("editSchedule", editSchedule(r));
        m.put("approveLeave", approveLeave(r));
        m.put("approveTimesheets", approveTimesheets(r));
        m.put("manageRooms", manageRooms(r));
        m.put("inspectRooms", inspectRooms(r));
        m.put("manageStays", manageStays(r));
        m.put("manageTasks", manageTasks(r));
        m.put("manageMaintenance", manageMaintenance(r));
        m.put("viewReports", viewReports(r));
        m.put("viewReviews", viewReviews(r));
        m.put("broadcast", broadcast(r));
        return m;
    }
}
