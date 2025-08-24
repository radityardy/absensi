'use client';
import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon, Send } from 'lucide-react';
import { leaveRequests, currentUser } from '@/lib/data';
import type { LeaveRequest } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { DateRange } from 'react-day-picker';
import { addDays, format, differenceInCalendarDays, isSameWeek } from 'date-fns';

const initialLeaveRequests = leaveRequests.filter(r => r.userId === currentUser.id);

export default function EmployeeLeavePage() {
  const [history, setHistory] = React.useState<LeaveRequest[]>([]);
  const [date, setDate] = React.useState<DateRange | undefined>();
  const [reason, setReason] = React.useState('');
  const { toast } = useToast();

  React.useEffect(() => {
    const storedData = localStorage.getItem('leaveRequests');
    setHistory(storedData ? JSON.parse(storedData) : initialLeaveRequests);
  }, []);

  const handleSubmit = () => {
    if (!date?.from || !date?.to || !reason) {
      toast({
        variant: 'destructive',
        title: 'Gagal Mengirim Permintaan',
        description: 'Silakan isi semua kolom sebelum mengirim.',
      });
      return;
    }

    const newRequest: LeaveRequest = {
      id: `l${history.length + 10}`,
      userId: currentUser.id,
      userName: currentUser.name,
      startDate: date.from,
      endDate: date.to,
      reason: reason,
      status: 'Pending',
    };
    
    const updatedHistory = [newRequest, ...history];
    setHistory(updatedHistory);
    localStorage.setItem('leaveRequests', JSON.stringify(updatedHistory));
    window.dispatchEvent(new Event('storage')); // Notify other components

    // Reset form
    setDate(undefined);
    setReason('');

    toast({
      title: 'Permintaan Terkirim',
      description: 'Permintaan cuti Anda telah berhasil dikirim.',
    });
  };
  
  const isDayDisabled = (day: Date) => {
    const dayOfWeek = day.getDay();
    // Allow Monday, Wednesday, Thursday
    return dayOfWeek !== 1 && dayOfWeek !== 3 && dayOfWeek !== 4;
  }

  const handleDateSelect = (selectedRange: DateRange | undefined) => {
    if (selectedRange?.from && selectedRange?.to) {
      const daysDifference = differenceInCalendarDays(selectedRange.to, selectedRange.from);
      const sameWeek = isSameWeek(selectedRange.from, selectedRange.to, { weekStartsOn: 1 /* Monday */ });

      if (daysDifference > 1 || !sameWeek) {
        toast({
          variant: "destructive",
          title: "Pemilihan Tanggal Tidak Valid",
          description: "Anda hanya dapat memilih maksimal 2 hari berturut-turut dalam minggu yang sama.",
        });
        // Reset selection by setting only the first day
        setDate({ from: selectedRange.from, to: undefined });
        return;
      }
    }
    setDate(selectedRange);
  };


  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Request Leave</CardTitle>
          <CardDescription>Fill out the form to request time off.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="date">Date Range</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date?.from ? (
                    date.to ? (
                      <>
                        {format(date.from, "LLL dd, y")} -{" "}
                        {format(date.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(date.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={date?.from}
                  selected={date}
                  onSelect={handleDateSelect}
                  numberOfMonths={2}
                  disabled={[
                    { before: addDays(new Date(), 1) },
                    isDayDisabled
                  ]}
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Textarea 
              id="reason" 
              placeholder="Please provide a brief reason for your leave..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <Button className="w-full" onClick={handleSubmit}>
            <Send className="mr-2 h-4 w-4" />
            Submit Request
          </Button>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>My Leave History</CardTitle>
          <CardDescription>Your past and pending leave requests.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.map(request => (
                <TableRow key={request.id}>
                  <TableCell>{new Date(request.startDate).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(request.endDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant={request.status === 'Approved' ? 'secondary' : request.status === 'Pending' ? 'outline' : 'destructive'}>
                      {request.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
