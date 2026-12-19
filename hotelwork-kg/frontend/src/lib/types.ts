export type Role = "OWNER" | "ADMIN" | "HOUSEKEEPING_MANAGER" | "SHIFT_MANAGER" | "EMPLOYEE";

export interface Employee {
  id: number;
  hotelId: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  role: Role;
  jobTitle?: string | null;
  department?: string | null;
  status: string;
  locale?: string;
  mustChangePassword?: boolean | null;
}
export interface Hotel { id: number; name: string; city?: string | null; phone?: string | null; address?: string | null; propertyType?: string | null; reviewToken: string }
export type Permissions = Record<string, boolean>;
export interface Me { user: Employee; hotel: Hotel; permissions: Permissions }

export interface Shift {
  id: number; employeeId: number | null; shiftDate: string; startTime: string; endTime: string;
  jobTitle?: string | null; note?: string | null; status: string;
}
export interface Task {
  id: number; title: string; description?: string | null; priority: string; status: string;
  assigneeId?: number | null; createdById?: number | null; roomId?: number | null; dueDate?: string | null;
  hasPhoto: boolean; createdAt: string;
}
export interface Room {
  id: number; roomNumber: string; floor?: number | null; roomType?: string | null; status: string;
  occupied: boolean; assigneeId?: number | null;
}
export interface Stay { id: number; roomId: number; guestName: string; checkIn: string; checkOut: string; status: string }
export interface Maintenance {
  id: number; roomId?: number | null; title: string; description?: string | null; priority: string;
  status: string; reportedById?: number | null; assigneeId?: number | null; createdAt: string;
}
export interface Leave {
  id: number; employeeId: number; leaveType: string; startDate: string; endDate: string;
  reason?: string | null; status: string;
}
export interface TimeEntry {
  id: number; employeeId: number; clockIn: string; clockOut?: string | null;
  breakStartedAt?: string | null; breakMinutes: number; status: string;
}
export interface ChatMessage { id: number; senderId: number; recipientId?: number | null; body: string; createdAt: string; readAt?: string | null }
export interface Swap { id: number; shiftId: number; requesterId: number; targetEmployeeId?: number | null; note?: string | null; status: string; createdAt: string }
export interface Notice { id: number; title: string; body?: string | null; readAt?: string | null; createdAt: string }
export interface Review { id: number; guestName?: string | null; roomNumber?: string | null; rating: number; commentText?: string | null; createdAt: string }
export interface AuditEntry { id: number; actorId?: number | null; action: string; entity?: string | null; details?: string | null; createdAt: string }
