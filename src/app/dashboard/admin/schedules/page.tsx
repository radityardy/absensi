
'use client';

import * as React from 'react';
import { addDays, format, startOfWeek } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { users } from '@/lib/data';

const shifts: ('Morning' | 'Afternoon' | 'Night' | 'Off')[] = ['Morning', 'Afternoon', 'Night', 'Off'];
const employeeUsers = users.filter(u => u.role === 'employee');

const getWeekDays = () => {
    const today = new Date();
    // Start of the week is Monday
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    return Array.from({ length: 7 }).map((_, i) => addDays(weekStart, i));
};

export default function AdminSchedulesPage() {
  const weekDates = getWeekDays();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Employee Schedules</CardTitle>
        <CardDescription>Manage weekly shifts for all employees. Changes are saved automatically.</CardDescription>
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
