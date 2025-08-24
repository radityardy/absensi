import type { User, Schedule, LeaveRequest, SwapRequest, AttendanceLog } from './types';

export const users: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@example.com', role: 'admin', avatarUrl: 'https://placehold.co/100x100.png', position: 'System Admin' },
  { id: '2', name: 'Alice Johnson', email: 'alice@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'Frontend Developer' },
  { id: '3', name: 'Bob Williams', email: 'bob@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'Backend Developer' },
  { id: '4', name: 'Charlie Brown', email: 'charlie@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'UI/UX Designer' },
  { id: '5', name: 'Diana Prince', email: 'diana@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'Project Manager' },
  { id: '6', name: 'Ethan Hunt', email: 'ethan@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'QA Engineer' },
  { id: '7', name: 'Fiona Glenanne', email: 'fiona@example.com', role: 'employee', avatarUrl: 'https://placehold.co/100x100.png', position: 'DevOps Specialist' },
];

export const schedules: Schedule[] = [
  // Schedules for Alice
  { id: 's1', userId: '2', date: new Date(), shift: 'Morning' },
  // ... more schedules
];

export const leaveRequests: LeaveRequest[] = [
  { id: 'l1', userId: '2', userName: 'Alice Johnson', startDate: new Date(2024, 6, 25), endDate: new Date(2024, 6, 26), reason: 'Family event', status: 'Approved' },
  { id: 'l2', userId: '3', userName: 'Bob Williams', startDate: new Date(2024, 7, 1), endDate: new Date(2024, 7, 5), reason: 'Vacation', status: 'Pending' },
  { id: 'l3', userId: '4', userName: 'Charlie Brown', startDate: new Date(2024, 7, 10), endDate: new Date(2024, 7, 10), reason: 'Medical appointment', status: 'Pending' },
];

export const swapRequests: SwapRequest[] = [
  { id: 'sw1', requestingUserId: '2', requestingUserName: 'Alice Johnson', requestedUserId: '3', requestedUserName: 'Bob Williams', requestingUserShift: { date: new Date(2024, 7, 8), shift: 'Morning' }, requestedUserShift: { date: new Date(2024, 7, 9), shift: 'Afternoon' }, status: 'Pending' },
  { id: 'sw2', requestingUserId: '4', requestingUserName: 'Charlie Brown', requestedUserId: '5', requestedUserName: 'Diana Prince', requestingUserShift: { date: new Date(2024, 7, 12), shift: 'Night' }, requestedUserShift: { date: new Date(2024, 7, 12), shift: 'Morning' }, status: 'Approved' },
];

export const attendanceLogs: AttendanceLog[] = [
  { id: 'a1', userId: '2', userName: 'Alice Johnson', checkIn: new Date(new Date().setHours(8, 55, 0)), checkOut: new Date(new Date().setHours(17, 5, 0)), shift: 'Pagi 1', status: 'On Time' },
  { id: 'a2', userId: '3', userName: 'Bob Williams', checkIn: new Date(new Date().setHours(9, 15, 0)), checkOut: new Date(new Date().setHours(17, 30, 0)), shift: 'Pagi 2', status: 'Late' },
  { id: 'a3', userId: '4', userName: 'Charlie Brown', checkIn: new Date(new Date().setHours(8, 45, 0)), checkOut: null, shift: 'Pagi 1', status: 'On Time' },
  { id: 'a4', userId: '5', userName: 'Diana Prince', checkIn: new Date(new Date(new Date().setDate(new Date().getDate() -1)).setHours(9, 0, 0)), checkOut: new Date(new Date(new Date().setDate(new Date().getDate() -1)).setHours(17, 0, 0)), shift: 'Pagi 2', status: 'On Time' },
];

export const currentUser = users[1]; // Default to employee for now
export const currentAdmin = users[0];
