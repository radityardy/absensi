import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Download, Calendar as CalendarIcon, Search } from 'lucide-react';
import { attendanceLogs, shiftSchedules } from '@/lib/data';
import type { AttendanceLog, Shift } from '@/lib/types';

const getStatus = (checkIn: Date, shift: Shift): 'On Time' | 'Late' | 'Absent' => {
    const schedule = shiftSchedules[shift];
    if (!schedule) {
        return 'Absent'; // Or handle as per logic for Off/Unassigned shifts
    }

    const checkInTime = new Date(checkIn);
    const shiftStartTime = new Date(checkIn);
    shiftStartTime.setHours(schedule.start.hour, schedule.start.minute, 0, 0);

    return checkInTime <= shiftStartTime ? 'On Time' : 'Late';
};

const processedAttendanceLogs: AttendanceLog[] = attendanceLogs.map(log => ({
    ...log,
    status: getStatus(log.checkIn, log.shift)
}));

export default function AdminAttendancePage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance Records</CardTitle>
        <CardDescription>View and export employee attendance logs.</CardDescription>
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