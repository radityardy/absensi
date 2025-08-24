'use client';

import * as React from 'react';
import { addDays, format, startOfWeek, subDays, eachDayOfInterval } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { users, leaveRequests as initialLeaveRequests } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import type { Shift } from '@/lib/types';

type Jobdesk = 'WA' | 'Email';

const allShifts: Shift[] = ['Unassigned', 'Pagi 1', 'Pagi 2', 'Middle', 'Siang', 'Malam', 'Off', 'Cuti'];
const jobdesks: Jobdesk[] = ['WA', 'Email'];
const employeeUsers = users.filter(u => u.role === 'employee');

const getWeekDays = (startDate: Date) => {
    return Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));
};

interface ScheduleData {
    [key: string]: { // key is `${userId}-${date}`
        shift: Shift;
        jobdesk?: Jobdesk;
    };
}

// This is a simplified in-memory store. In a real app, you'd use a state manager like Zustand or Redux.
const scheduleStore: {
  data: ScheduleData;
  listeners: Set<() => void>;
  update: (updater: (prev: ScheduleData) => ScheduleData) => void;
  subscribe: (listener: () => void) => () => void;
} = {
  data: {},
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

// Pre-fill schedule with approved leave
initialLeaveRequests.forEach(req => {
    if (req.status === 'Approved') {
        const dates = eachDayOfInterval({ start: req.startDate, end: req.endDate });
        dates.forEach(date => {
            const key = `${req.userId}-${format(date, 'yyyy-MM-dd')}`;
            scheduleStore.data[key] = { shift: 'Cuti', jobdesk: undefined };
        });
    }
});


export { scheduleStore };

export default function AdminSchedulesPage() {
  const [weekStartDate, setWeekStartDate] = React.useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [scheduleData, setScheduleData] = React.useState<ScheduleData>(scheduleStore.data);
  const { toast } = useToast();

  React.useEffect(() => {
    const unsubscribe = scheduleStore.subscribe(() => {
      setScheduleData(scheduleStore.data);
    });
    return unsubscribe;
  }, []);
  
  const weekDates = getWeekDays(weekStartDate);

  const handlePreviousWeek = () => {
    setWeekStartDate(subDays(weekStartDate, 7));
  };

  const handleNextWeek = () => {
    setWeekStartDate(addDays(weekStartDate, 7));
  };

  const getAssignedShiftsForDay = (date: Date) => {
      const assignedShifts: { shift: Shift, jobdesk?: Jobdesk }[] = [];
      employeeUsers.forEach(user => {
          const key = `${user.id}-${format(date, 'yyyy-MM-dd')}`;
          if (scheduleData[key] && scheduleData[key].shift !== 'Unassigned' && scheduleData[key].shift !== 'Off') {
              assignedShifts.push(scheduleData[key]);
          }
      });
      return assignedShifts;
  };

  const handleShiftChange = (userId: string, date: Date, newShift: Shift) => {
    const key = `${userId}-${format(date, 'yyyy-MM-dd')}`;
    
    scheduleStore.update(prev => {
        const newScheduleData = { ...prev };
        
        const assignedShiftsOnDay = getAssignedShiftsForDay(date);
        
        // Prevent changing from Cuti
        if (newScheduleData[key]?.shift === 'Cuti') {
            toast({
                variant: 'destructive',
                title: 'Tidak Dapat Diubah',
                description: 'Jadwal cuti tidak dapat diubah dari halaman ini.',
            });
            return prev;
        }

        const assignedJobdesks = assignedShiftsOnDay
            .filter(s => ['Pagi 1', 'Pagi 2', 'Middle'].includes(s.shift) && s.jobdesk)
            .map(s => s.jobdesk);

        if (newShift !== 'Unassigned' && newShift !== 'Off' && newShift !== 'Cuti') {
            const isShiftTaken = assignedShiftsOnDay.some(s => s.shift === newShift);
            if (isShiftTaken) {
                toast({
                    variant: 'destructive',
                    title: 'Shift Sudah Diambil',
                    description: `Shift "${newShift}" sudah ditugaskan kepada karyawan lain pada hari ini.`,
                });
                return prev;
            }
        }

        const isPagi1Taken = assignedShiftsOnDay.some(s => s.shift === 'Pagi 1');
        const isPagi2Taken = assignedShiftsOnDay.some(s => s.shift === 'Pagi 2');

        let newJobdesk: Jobdesk | undefined = undefined;
        const needsJobdesk = (newShift === 'Pagi 1' || newShift === 'Pagi 2') || (newShift === 'Middle' && (!isPagi1Taken || !isPagi2Taken));

        if (needsJobdesk) {
            if (assignedJobdesks.includes('WA')) {
                newJobdesk = 'Email';
            } else if (assignedJobdesks.includes('Email')) {
                newJobdesk = 'WA';
            } else {
                newJobdesk = 'WA';
            }
        }

        newScheduleData[key] = { shift: newShift, jobdesk: newJobdesk };

        // Auto-fill logic
        const isMonday = date.getDay() === 1;
        const isAutoFillShift = ['Middle', 'Siang', 'Malam'].includes(newShift);

        if (isMonday && isAutoFillShift) {
            for (let i = 1; i < 7; i++) {
                const nextDay = addDays(date, i);
                const nextDayKey = `${userId}-${format(nextDay, 'yyyy-MM-dd')}`;
                const dayOfWeek = nextDay.getDay();

                if (dayOfWeek >= 2 && dayOfWeek <= 5) {
                    newScheduleData[nextDayKey] = { shift: newShift, jobdesk: undefined };
                } else if (dayOfWeek === 6 || dayOfWeek === 0) {
                     newScheduleData[nextDayKey] = { shift: 'Off', jobdesk: undefined };
                }
            }
        }
        return newScheduleData;
    });
}


  const handleJobdeskChange = (userId: string, date: Date, jobdesk: Jobdesk) => {
      const key = `${userId}-${format(date, 'yyyy-MM-dd')}`;
      scheduleStore.update(prev => ({
          ...prev,
          [key]: {
              ...prev[key],
              jobdesk: jobdesk
          }
      }));
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle>Employee Schedules</CardTitle>
            <CardDescription>Manage weekly shifts for all employees. Changes are saved automatically.</CardDescription>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={handlePreviousWeek}>
                <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleNextWeek}>
                <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[200px] sticky left-0 bg-card z-10">Employee</TableHead>
                {weekDates.map(date => (
                  <TableHead key={date.toISOString()} className="text-center min-w-[250px]">
                    <div>{format(date, 'EEE')}</div>
                    <div className="text-xs font-normal text-muted-foreground">{format(date, 'dd MMM')}</div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {employeeUsers.map(user => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium sticky left-0 bg-card z-10">
                    {user.name}
                  </TableCell>
                  {weekDates.map(date => {
                    const key = `${user.id}-${format(date, 'yyyy-MM-dd')}`;
                    const currentShiftData = scheduleData[key];
                    const currentShift = currentShiftData?.shift || 'Unassigned';
                    const currentJobdesk = currentShiftData?.jobdesk;

                    const assignedShiftsOnDay = getAssignedShiftsForDay(date);
                    const isPagi1Taken = assignedShiftsOnDay.some(s => s.shift === 'Pagi 1');
                    const isPagi2Taken = assignedShiftsOnDay.some(s => s.shift === 'Pagi 2');
                    
                    const showJobdesk = (currentShift === 'Pagi 1' || currentShift === 'Pagi 2') || (currentShift === 'Middle' && !isPagi1Taken && !isPagi2Taken);
                    const isLeave = currentShift === 'Cuti';

                    return (
                      <TableCell key={date.toISOString()} className="text-center">
                        <div className="flex gap-2">
                           <Select 
                              value={currentShift} 
                              onValueChange={(newShift: Shift) => handleShiftChange(user.id, date, newShift)}
                              disabled={isLeave}
                           >
                              <SelectTrigger className={isLeave ? "bg-accent text-accent-foreground border-dashed" : ""}>
                                  <SelectValue placeholder="Unassigned" />
                              </SelectTrigger>
                              <SelectContent>
                                {allShifts.map(shift => {
                                  const isTaken = assignedShiftsOnDay.some(s => s.shift === shift && shift !== 'Unassigned' && shift !== 'Off');
                                  const isDisabled = isTaken && currentShift !== shift;

                                  return (
                                    <SelectItem key={shift} value={shift} disabled={isDisabled}>
                                      {shift}
                                    </SelectItem>
                                  )
                                })}
                              </SelectContent>
                           </Select>

                           {showJobdesk && (
                            <Select 
                              value={currentJobdesk} 
                              onValueChange={(newJobdesk: Jobdesk) => handleJobdeskChange(user.id, date, newJobdesk)}
                            >
                              <SelectTrigger>
                                  <SelectValue placeholder="Jobdesk" />
                              </SelectTrigger>
                              <SelectContent>
                                {jobdesks.map(jd => (
                                  <SelectItem key={jd} value={jd}>{jd}</SelectItem>
                                ))}
                              </SelectContent>
                           </Select>
                           )}
                        </div>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
