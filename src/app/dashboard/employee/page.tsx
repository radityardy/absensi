'use client';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Clock, Fingerprint, LogIn, LogOut, History, Briefcase, Calendar } from 'lucide-react';
import { currentUser, leaveRequests, swapRequests, attendanceLogs, shiftSchedules } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { LeaveRequest, SwapRequest, AttendanceLog } from '@/lib/types';
import { format, set, addHours } from 'date-fns';


export default function EmployeeDashboard() {
  const [isCheckedIn, setIsCheckedIn] = useState(true);
  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [isShiftOver, setIsShiftOver] = useState(false);
  const { toast } = useToast();

  const [userLeaveRequests, setUserLeaveRequests] = useState<LeaveRequest[]>([]);
  const [userSwapRequests, setUserSwapRequests] = useState<SwapRequest[]>([]);

  // Find today's shift for the current user
  const todayLog = attendanceLogs.find(log => log.userId === currentUser.id && new Date(log.checkIn).toDateString() === new Date().toDateString());
  const todayShift = todayLog ? todayLog.shift : null;
  const shiftInfo = todayShift ? shiftSchedules[todayShift] : null;

  useEffect(() => {
    // Load initial data from localStorage or fallback to mock data
    const storedLeaveRequests = localStorage.getItem('leaveRequests');
    const storedSwapRequests = localStorage.getItem('swapRequests');
    
    setUserLeaveRequests(storedLeaveRequests ? JSON.parse(storedLeaveRequests) : leaveRequests.filter(r => r.userId === currentUser.id));
    setUserSwapRequests(storedSwapRequests ? JSON.parse(storedSwapRequests) : swapRequests.filter(r => r.requestingUserId === currentUser.id || r.requestedUserId === currentUser.id));

    const handleStorageChange = () => {
      const updatedLeave = localStorage.getItem('leaveRequests');
      const updatedSwap = localStorage.getItem('swapRequests');
      if (updatedLeave) {
        setUserLeaveRequests(JSON.parse(updatedLeave));
      }
      if (updatedSwap) {
        setUserSwapRequests(JSON.parse(updatedSwap));
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
      setCurrentDate(format(now, 'EEEE, MMMM d, yyyy'));

      if (shiftInfo) {
          const shiftEndTime = set(now, { hours: shiftInfo.end.hour, minutes: shiftInfo.end.minute, seconds: 0, milliseconds: 0 });
          const autoCheckoutTime = addHours(shiftEndTime, 1);
          setIsShiftOver(now >= autoCheckoutTime);
      } else {
          // If no shift today, maybe they can't check in/out? For now, allow checkout anytime.
          setIsShiftOver(true);
      }

    }, 1000);

    return () => {
      clearInterval(timer);
      window.removeEventListener('storage', handleStorageChange);
    }
  }, [shiftInfo]);


  const handleCheckInOut = () => {
    const newStatus = !isCheckedIn;
    setIsCheckedIn(newStatus);
    toast({
      title: `Successfully ${newStatus ? 'Checked In' : 'Checked Out'}`,
      description: `Your status has been updated.`,
    });
  };
  
  const userAttendanceLogs = attendanceLogs.filter(log => log.userId === currentUser.id);

  const canCheckOut = isCheckedIn && isShiftOver;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Welcome back, {currentUser.name}!</CardTitle>
            <CardDescription>Here's your summary for today.</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Fingerprint /> Attendance</CardTitle>
             <CardDescription>Your current status and recent check-in/out history.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-accent/50 rounded-lg">
                <div className="text-lg">
                You are currently <span className="font-bold text-primary">{isCheckedIn ? 'Checked In' : 'Checked Out'}</span>.
                </div>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span tabIndex={0}>
                         <Button size="lg" onClick={handleCheckInOut} disabled={isCheckedIn && !canCheckOut}>
                           {isCheckedIn ? <LogOut className="mr-2 h-5 w-5" /> : <LogIn className="mr-2 h-5 w-5" />}
                           {isCheckedIn ? 'Check Out' : 'Check In'}
                         </Button>
                      </span>
                    </TooltipTrigger>
                    {isCheckedIn && !canCheckOut && (
                      <TooltipContent>
                        <p>You can check out 1 hour after your shift ends.</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
            </div>
             <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2 text-sm"><History className="h-4 w-4" /> Attendance Log</h3>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Check-in</TableHead>
                            <TableHead>Check-out</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {userAttendanceLogs.map(log => (
                            <TableRow key={log.id}>
                                <TableCell>{new Date(log.checkIn).toLocaleDateString()}</TableCell>
                                <TableCell>{new Date(log.checkIn).toLocaleTimeString()}</TableCell>
                                <TableCell>{log.checkOut ? new Date(log.checkOut).toLocaleTimeString() : 'N/A'}</TableCell>
                                <TableCell>
                                    <Badge variant={(log as AttendanceLog).status === 'On Time' ? 'secondary' : (log as AttendanceLog).status === 'Late' ? 'destructive' : 'outline'}>
                                    {(log as AttendanceLog).status}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Clock /> Today's Schedule</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {shiftInfo ? (
              <div>
                <div className="text-2xl font-bold">{todayShift}</div>
                <div className="text-muted-foreground">{`${String(shiftInfo.start.hour).padStart(2, '0')}:${String(shiftInfo.start.minute).padStart(2, '0')} - ${String(shiftInfo.end.hour).padStart(2, '0')}:${String(shiftInfo.end.minute).padStart(2, '0')}`}</div>
                <div className="flex items-center gap-2 text-muted-foreground mt-2">
                  <Briefcase className="h-4 w-4" />
                  <span className="text-sm">Jobdesk: Handle WA/Email</span>
                </div>
              </div>
            ) : (
                 <div className="text-muted-foreground">No shift scheduled for today.</div>
            )}
             {currentTime && (
                <div className="p-3 bg-accent/50 rounded-lg text-center">
                    <div className="font-mono text-2xl font-bold text-primary">{currentTime}</div>
                    <div className="text-xs text-muted-foreground flex items-center justify-center gap-2 mt-1">
                        <Calendar className="h-4 w-4" />
                        <span>{currentDate}</span>
                    </div>
                </div>
             )}
          </CardContent>
        </Card>
        <Card>
           <CardHeader>
             <CardTitle>My Requests</CardTitle>
             <CardDescription>History of your leave and swap requests.</CardDescription>
           </CardHeader>
           <CardContent>
                <Tabs defaultValue="leave">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="leave">Leave</TabsTrigger>
                        <TabsTrigger value="swap">Swap</TabsTrigger>
                    </TabsList>
                    <TabsContent value="leave" className="mt-4">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {userLeaveRequests.map(req => (
                                    <TableRow key={req.id}>
                                        <TableCell>{new Date(req.startDate).toLocaleDateString()}</TableCell>
                                        <TableCell><Badge variant={req.status === 'Approved' ? 'secondary' : req.status === 'Pending' ? 'outline' : 'destructive'}>{req.status}</Badge></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TabsContent>
                    <TabsContent value="swap" className="mt-4">
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>With</TableHead>
                                    <TableHead>Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {userSwapRequests.map(req => (
                                    <TableRow key={req.id}>
                                        <TableCell>{req.requestedUserName}</TableCell>
                                        <TableCell><Badge variant={req.status === 'Approved' ? 'secondary' : req.status === 'Pending' ? 'outline' : 'destructive'}>{req.status}</Badge></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TabsContent>
                </Tabs>
           </CardContent>
        </Card>
      </div>
    </div>
  );
}
