
'use client';

import * as React from 'react';
import { addDays, format, startOfWeek, subDays } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { users } from '@/lib/data';

const shifts: ('Morning' | 'Afternoon' | 'Night' | 'Off')[] = ['Morning', 'Afternoon', 'Night', 'Off'];
const employeeUsers = users.filter(u => u.role === 'employee');

const getWeekDays = (startDate: Date) => {
    return Array.from({ length: 7 }).map((_, i) => addDays(startDate, i));
};

export default function AdminSchedulesPage() {
  const [weekStartDate, setWeekStartDate] = React.useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const weekDates = getWeekDays(weekStartDate);

  const handlePreviousWeek = () => {
    setWeekStartDate(subDays(weekStartDate, 7));
  };

  const handleNextWeek = () => {
    setWeekStartDate(addDays(weekStartDate, 7));
  };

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
                <TableHead className="min-w-[200px]">Employee</TableHead>
                {weekDates.map(date => (
                  <TableHead key={date.toISOString()} className="text-center min-w-[150px]">
                    <div>{format(date, 'EEE')}</div>
                    <div className="text-xs font-normal text-muted-foreground">{format(date, 'dd MMM')}</div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {employeeUsers.map(user => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-sm text-muted-foreground">{user.position}</div>
                  </TableCell>
                  {weekDates.map(date => {
                    const dayOfWeek = date.getDay();
                    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
                    return (
                      <TableCell key={`${user.id}-${date.toISOString()}`} className="text-center">
                        <Select defaultValue={isWeekend ? 'Off' : 'Morning'}>
                          <SelectTrigger className="w-[120px] mx-auto">
                            <SelectValue placeholder="Select shift" />
                          </SelectTrigger>
                          <SelectContent>
                            {shifts.map(shift => (
                              <SelectItem key={shift} value={shift}>{shift}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
