'use client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Download, Calendar as CalendarIcon, Search, Camera, MapPin } from 'lucide-react';
import { attendanceLogs as initialAttendanceLogs, shiftSchedules } from '@/lib/data';
import type { AttendanceLog, Shift } from '@/lib/types';
import * as React from 'react';
import { addMinutes, addHours, set, addDays } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import Image from 'next/image';

const getStatus = (checkIn: Date, shift: Shift): 'On Time' | 'Late' | 'Absent' => {
    const schedule = shiftSchedules[shift];
    if (!schedule) {
        return 'Absent'; 
    }

    const checkInTime = new Date(checkIn);
    const shiftStartTime = set(checkIn, { hours: schedule.start.hour, minutes: schedule.start.minute, seconds: 0, milliseconds: 0 });
    
    const gracePeriodEndTime = addMinutes(shiftStartTime, 30);

    return checkInTime <= gracePeriodEndTime ? 'On Time' : 'Late';
};

const getEffectiveCheckOut = (log: Omit<AttendanceLog, 'status'>): Date | null => {
    if (log.checkOut) {
        return log.checkOut;
    }
    const schedule = shiftSchedules[log.shift];
    if (!schedule) {
        return null;
    }

    let shiftEndTime = set(log.checkIn, { hours: schedule.end.hour, minutes: schedule.end.minute, seconds: 0, milliseconds: 0 });
    
    // Handle overnight shifts like 'Malam'
    if (schedule.end.hour < schedule.start.hour) {
        shiftEndTime = addDays(shiftEndTime, 1);
    }
    
    return addHours(shiftEndTime, 1);
}

export default function AdminAttendancePage() {
    const [processedAttendanceLogs, setProcessedAttendanceLogs] = React.useState<AttendanceLog[]>([]);

    React.useEffect(() => {
        const logs = initialAttendanceLogs.map(log => {
            const effectiveCheckOut = getEffectiveCheckOut(log);
            return {
                ...log,
                checkOut: effectiveCheckOut, // Use effective check-out time
                status: getStatus(log.checkIn, log.shift)
            };
        });
        setProcessedAttendanceLogs(logs);
    }, []);


  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance Records</CardTitle>
        <CardDescription>View and export employee attendance logs with selfie and location data.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
          <div className="relative flex-1 w-full sm:max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by employee name..."
              className="pl-8"
            />
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto">
                <CalendarIcon className="mr-2 h-4 w-4" />
                Filter by date
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="range" />
            </PopoverContent>
          </Popover>
          <Button className="w-full sm:w-auto ml-auto">
            <Download className="mr-2 h-4 w-4" />
            Export to Excel
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Employee</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Shift</TableHead>
              <TableHead>Check-in</TableHead>
              <TableHead>Check-out</TableHead>
              <TableHead>Selfie</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {processedAttendanceLogs.map(log => (
              <TableRow key={log.id}>
                <TableCell>{log.userName}</TableCell>
                <TableCell>{log.checkIn.toLocaleDateString()}</TableCell>
                <TableCell>{log.shift}</TableCell>
                <TableCell>{log.checkIn.toLocaleTimeString()}</TableCell>
                <TableCell>{log.checkOut ? log.checkOut.toLocaleTimeString() : 'N/A'}</TableCell>
                 <TableCell>
                  {log.selfieUrl ? (
                    <Dialog>
                      <DialogTrigger asChild>
                         <Avatar className="cursor-pointer">
                            <AvatarImage src={log.selfieUrl} alt={`Selfie of ${log.userName}`} />
                            <AvatarFallback><Camera /></AvatarFallback>
                        </Avatar>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Selfie: {log.userName}</DialogTitle>
                        </DialogHeader>
                        <Image src={log.selfieUrl} alt={`Selfie of ${log.userName}`} width={400} height={400} className="rounded-md mx-auto" />
                      </DialogContent>
                    </Dialog>
                  ) : 'N/A'}
                </TableCell>
                <TableCell>
                  {log.location ? (
                    <a href={`https://www.google.com/maps/search/?api=1&query=${log.location.latitude},${log.location.longitude}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline">
                      <MapPin className="h-4 w-4" /> View Map
                    </a>
                  ) : 'N/A'}
                </TableCell>
                <TableCell>
                  <Badge variant={log.status === 'On Time' ? 'secondary' : log.status === 'Late' ? 'destructive' : 'outline'}>
                    {log.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
