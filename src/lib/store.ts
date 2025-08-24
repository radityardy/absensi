import { eachDayOfInterval, format } from 'date-fns';
import { leaveRequests } from './data';
import type { Shift, Jobdesk } from './types';

export interface ScheduleData {
  [key: string]: { // key is `${userId}-${yyyy-MM-dd}`
    shift: Shift;
    jobdesk?: Jobdesk;
  };
}

const initialScheduleData: ScheduleData = {};

// Pre-fill schedule with approved leave from mock data
leaveRequests.forEach(req => {
  if (req.status === 'Approved') {
    const dates = eachDayOfInterval({ start: req.startDate, end: req.endDate });
    dates.forEach(date => {
      const key = `${req.userId}-${format(date, 'yyyy-MM-dd')}`;
      initialScheduleData[key] = { shift: 'Cuti', jobdesk: undefined };
    });
  }
});


// This is a simplified in-memory store. In a real app, you'd use a state manager like Zustand or Redux.
export const scheduleStore: {
  data: ScheduleData;
  listeners: Set<() => void>;
  update: (updater: (prev: ScheduleData) => ScheduleData) => void;
  subscribe: (listener: () => void) => () => void;
} = {
  data: initialScheduleData,
  listeners: new Set(),
  update(updater) {
    this.data = updater(this.data);
    this.listeners.forEach((l) => l());
  },
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  },
};
