export type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'employee';
  avatarUrl: string;
  position: string;
};

export type Schedule = {
  id: string;
  userId: string;
  date: Date;
  shift: 'Pagi 1' | 'Pagi 2' | 'Middle' | 'Siang' | 'Malam' | 'Off' | 'Unassigned' | 'Cuti';
};

export type LeaveRequest = {
  id: string;
  userId: string;
  userName: string;
  startDate: Date;
  endDate: Date;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
};

export type SwapRequest = {
  id: string;
  requestingUserId: string;
  requestingUserName: string;
  requestedUserId: string;
  requestedUserName: string;
  requestingUserShift: { date: Date; shift: Shift };
  requestedUserShift: { date: Date; shift: Shift };
  status: 'Pending' | 'Approved' | 'Rejected';
};

export type Shift = 'Pagi 1' | 'Pagi 2' | 'Middle' | 'Siang' | 'Malam' | 'Off' | 'Unassigned' | 'Cuti';
export type Jobdesk = 'WA' | 'Email';

export type AttendanceLog = {
  id: string;
  userId: string;
  userName: string;
  checkIn: Date;
  checkOut: Date | null;
  shift: Shift;
  status: 'On Time' | 'Late' | 'Absent';
  selfieUrl: string;
  location: {
    latitude: number;
    longitude: number;
  };
};
