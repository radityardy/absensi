
'use client';

import * as React from 'react';
import { addDays, format, startOfWeek, subDays } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { users } from '@/lib/data';

type Shift = 'Pagi 1' | 'Pagi 2' | 'Middle' | 'Siang' | 'Malam' | 'Off';
type Jobdesk = 'WA' | 'Email';

const shifts: Shift[] = ['Pagi 1', 'Pagi 2', 'Middle', 'Siang', 'Malam', 'Off'];
const jobdesks: Jobdesk[] = ['WA', 'Email'];
const employeeUsers = users.filter(u => u.role === 'employee');

const getWeekDays = (startDate: Date) => {
    return Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));
};

interface ScheduleData {
    [key: string]: {
        shift: Shift;
        jobdesk?: Jobdesk;
    };
}

export default function AdminSchedulesPage() {
  const [weekStartDate, setWeekStartDate] = React.useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [scheduleData, setScheduleData] = React.useState<ScheduleData>({});
  
  const weekDates = getWeekDays(weekStartDate);

  const handlePreviousWeek = () => {
    setWeekStartDate(subDays(weekStartDate, 7));
  };

  const handleNextWeek = () => {
    setWeekStartDate(addDays(weekStartDate, 7));
  };
  
  const handleShiftChange = (userId: string, date: Date, shift: Shift) => {
      const key = `${userId}-${format(date, 'yyyy-MM-dd')}`;
      const needsJobdesk = ['Pagi 1', 'Pagi 2', 'Middle'].includes(shift);
      
      setScheduleData(prev => ({
          ...prev,
          [key]: {
              ...prev[key],
              shift: shift,
              // Reset jobdesk if the new shift doesn't require one
              // or set a default if it does and wasn't set
              jobdesk: needsJobdesk ? (prev[key]?.jobdesk || 'WA') : undefined
          }
      }));
  }

  const handleJobdeskChange = (userId: string, date: Date, jobdesk: Jobdesk) => {
      const key = `${userId}-${format(date, 'yyyy-MM-dd')}`;
      setScheduleData(prev => ({
          ...prev,
          [key]: {
              ...prev[key],
              jobdesk: jobdesk
          }
      }));
  }

  const getInitialShift = (date: Date): Shift => {
      const dayOfWeek = date.getDay();
      return (dayOfWeek === 0 || dayOfWeek === 6) ? 'Off' : 'Pagi 1';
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
                    const currentShift = scheduleData[key]?.shift || getInitialShift(date);
                    const currentJobdesk = scheduleData[key]?.jobdesk;
                    const showJobdeskSelect = ['Pagi 1', 'Pagi 2', 'Middle'].includes(currentShift);

                    return (
                      <TableCell key={`${user.id}-${date.toISOString()}`} className="text-center">
                        <div className="flex items-center justify-center gap-2">
                            <Select 
                                value={currentShift} 
                                onValueChange={(value: Shift) => handleShiftChange(user.id, date, value)}
                            >
                              <SelectTrigger className="w-[120px]">
                                <SelectValue placeholder="Select shift" />
                              </SelectTrigger>
                              <SelectContent>
                                {shifts.map(shift => (
                                  <SelectItem key={shift} value={shift}>{shift}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>

                            {showJobdeskSelect && (
                               <Select 
                                    value={currentJobdesk || 'WA'}
                                    onValueChange={(value: Jobdesk) => handleJobdeskChange(user.id, date, value)}
                               >
                                  <SelectTrigger className="w-[100px]">
                                    <SelectValue placeholder="Jobdesk" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {jobdesks.map(jobdesk => (
                                      <SelectItem key={jobdesk} value={jobdesk}>{jobdesk}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                            )}
                        </div>
                      </TableCell>
                    )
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
