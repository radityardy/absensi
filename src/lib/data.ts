import type { User, LeaveRequest, SwapRequest, AttendanceLog, Shift } from './types';
import usersData from '@/data/users.json';
import leaveRequestsData from '@/data/leaveRequests.json';
import swapRequestsData from '@/data/swapRequests.json';
import attendanceLogsData from '@/data/attendanceLogs.json';
import shiftSchedulesData from '@/data/shiftSchedules.json';


// Note: Dates are stored as ISO strings in JSON. We need to convert them back to Date objects.
export const users: User[] = usersData;

export const leaveRequests: LeaveRequest[] = leaveRequestsData.map(req => ({
  ...req,
  startDate: new Date(req.startDate),
  endDate: new Date(req.endDate),
}));

export const swapRequests: SwapRequest[] = swapRequestsData.map(req => ({
  ...req,
  requestingUserShift: {
    ...req.requestingUserShift,
    date: new Date(req.requestingUserShift.date),
  },
  requestedUserShift: {
    ...req.requestedUserShift,
    date: new Date(req.requestedUserShift.date),
  },
}));


export const attendanceLogs: Omit<AttendanceLog, 'status'>[] = attendanceLogsData.map(log => ({
    ...log,
    checkIn: new Date(log.checkIn),
    checkOut: log.checkOut ? new Date(log.checkOut) : null,
}));


export const shiftSchedules: Record<Shift, { start: { hour: number, minute: number }, end: { hour: number, minute: number } } | null> = shiftSchedulesData;
