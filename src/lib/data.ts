import type { User, LeaveRequest, SwapRequest, AttendanceLog, Shift } from './types';

export const users: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@example.com', role: 'admin', avatarUrl: 'https://placehold.co/100x100.png', position: 'System Admin' },
  { id: '2', name: 'Alice Johnson', email: 'alice@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'Frontend Developer' },
  { id: '3', name: 'Bob Williams', email: 'bob@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'Backend Developer' },
  { id: '4', name: 'Charlie Brown', email: 'charlie@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'UI/UX Designer' },
  { id: '5', name: 'Diana Prince', email: 'diana@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'Project Manager' },
  { id: '6', name: 'Ethan Hunt', email: 'ethan@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'QA Engineer' },
  { id: '7', name: 'Fiona Glenanne', email: 'fiona@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'DevOps Specialist' },
];

export const leaveRequests: LeaveRequest[] = [
  { id: 'l1', userId: '2', userName: 'Alice Johnson', startDate: new Date(2024, 6, 25), endDate: new Date(2024, 6, 26), reason: 'Family event', status: 'Approved' },
  { id: 'l2', userId: '3', userName: 'Bob Williams', startDate: new Date(2024, 7, 1), endDate: new Date(2024, 7, 5), reason: 'Vacation', status: 'Pending' },
  { id: 'l3', userId: '4', userName: 'Charlie Brown', startDate: new Date(2024, 7, 10), endDate: new Date(2024, 7, 10), reason: 'Medical appointment', status: 'Pending' },
];

export const swapRequests: SwapRequest[] = [
  { id: 'sw1', requestingUserId: '2', requestingUserName: 'Alice Johnson', requestedUserId: '3', requestedUserName: 'Bob Williams', requestingUserShift: { date: new Date(2024, 7, 8), shift: 'Pagi 1' }, requestedUserShift: { date: new Date(2024, 7, 9), shift: 'Siang' }, status: 'Pending' },
  { id: 'sw2', requestingUserId: '4', requestingUserName: 'Charlie Brown', requestedUserId: '5', requestedUserName: 'Diana Prince', requestingUserShift: { date: new Date(2024, 7, 12), shift: 'Malam' }, requestedUserShift: { date: new Date(2024, 7, 12), shift: 'Pagi 1' }, status: 'Approved' },
];

export const attendanceLogs: Omit<AttendanceLog, 'status'>[] = [
  { id: 'a1', userId: '2', userName: 'Alice Johnson', checkIn: new Date(new Date().setHours(7, 5, 0)), checkOut: new Date(new Date().setHours(16, 5, 0)), shift: 'Pagi 1', selfieUrl: 'https://placehold.co/400x400.png', location: { latitude: 34.0522, longitude: -118.2437 } },
  { id: 'a2', userId: '3', userName: 'Bob Williams', checkIn: new Date(new Date().setHours(7, 15, 0)), checkOut: new Date(new Date().setHours(16, 30, 0)), shift: 'Pagi 2', selfieUrl: 'https://placehold.co/400x400.png', location: { latitude: 40.7128, longitude: -74.0060 } },
  { id: 'a3', userId: '4', userName: 'Charlie Brown', checkIn: new Date(new Date().setHours(8, 45, 0)), checkOut: null, shift: 'Middle', selfieUrl: 'https://placehold.co/400x400.png', location: { latitude: 41.8781, longitude: -87.6298 } },
  { id: 'a4', userId: '5', userName: 'Diana Prince', checkIn: new Date(new Date(new Date().setDate(new Date().getDate() -1)).setHours(13, 0, 0)), checkOut: new Date(new Date(new Date().setDate(new Date().getDate() -1)).setHours(22, 0, 0)), shift: 'Siang', selfieUrl: 'https://placehold.co/400x400.png', location: { latitude: 34.0522, longitude: -118.2437 } },
  { id: 'a5', userId: '6', userName: 'Ethan Hunt', checkIn: new Date(new Date(new Date().setDate(new Date().getDate() -1)).setHours(22, 10, 0)), checkOut: new Date(new Date().setHours(7, 0, 0)), shift: 'Malam', selfieUrl: 'https://placehold.co/400x400.png', location: { latitude: 48.8566, longitude: 2.3522 } },
];


export const shiftSchedules: Record<Shift, { start: { hour: number, minute: number }, end: { hour: number, minute: number } } | null> = {
  'Pagi 1': { start: { hour: 7, minute: 0 }, end: { hour: 16, minute: 0 } },
  'Pagi 2': { start: { hour: 7, minute: 0 }, end: { hour: 16, minute: 0 } },
  'Middle': { start: { hour: 8, minute: 30 }, end: { hour: 17, minute: 30 } },
  'Siang': { start: { hour: 13, minute: 0 }, end: { hour: 22, minute: 0 } },
  'Malam': { start: { hour: 22, minute: 0 }, end: { hour: 7, minute: 0 } }, // Crosses midnight
  'Off': null,
  'Unassigned': null,
  'Cuti': null,
};


export const getLoggedInUser = (): User | null => {
    if (typeof window !== 'undefined') {
        const storedUser = sessionStorage.getItem('currentUser');
        if (storedUser) {
            return JSON.parse(storedUser);
        }
    }
    return null;
}

export const currentUser = getLoggedInUser() || users[1]; // Fallback to a default employee
export const currentAdmin = users[0];
