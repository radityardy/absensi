'use client';
import { useState, useEffect, useCallback, memo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Clock, Fingerprint, LogIn, LogOut, History, Briefcase, Calendar as CalendarIcon, Send, Replace, Camera, MapPin, Loader2 } from 'lucide-react';
import { users as allUsers, leaveRequests as initialLeaveRequests, swapRequests as initialSwapRequests, attendanceLogs as initialAttendanceLogs, shiftSchedules } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { LeaveRequest, SwapRequest, AttendanceLog, User, Jobdesk } from '@/lib/types';
import { format, set, addHours, addDays, differenceInCalendarDays, isSameWeek } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { scheduleStore } from '@/lib/store';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { DateRange } from 'react-day-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Image from 'next/image';

const DashboardTab = memo(function DashboardTab({ currentUser }: { currentUser: User }) {
  const [isCheckedIn, setIsCheckedIn] = useState(true);
  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [isShiftOver, setIsShiftOver] = useState(false);
  const { toast } = useToast();
  
  const [isCheckInModalOpen, setIsCheckInModalOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const todayLog = initialAttendanceLogs.find(log => log.userId === currentUser.id && new Date(log.checkIn).toDateString() === new Date().toDateString());
  const todayShift = todayLog ? todayLog.shift : null;
  const shiftInfo = todayShift ? shiftSchedules[todayShift] : null;

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
      setCurrentDate(format(now, 'EEEE, MMMM d, yyyy'));

      if (shiftInfo) {
          const shiftEndTime = set(now, { hours: shiftInfo.end.hour, minutes: shiftInfo.end.minute, seconds: 0, milliseconds: 0 });
          const autoCheckoutTime = addHours(shiftEndTime, 1);
          setIsShiftOver(now >= autoCheckoutTime);
      } else {
          setIsShiftOver(true);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [shiftInfo]);
  
  const requestPermissions = useCallback(async () => {
    // Request camera permission
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasCameraPermission(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera permissions in your browser settings.',
      });
    }

    // Request location permission
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocation({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                });
                setLocationError(null);
            },
            (error) => {
                console.error('Error getting location:', error);
                setLocationError('Location access denied. Please enable it in your browser settings.');
                toast({
                    variant: 'destructive',
                    title: 'Location Access Denied',
                    description: 'Please enable location services.',
                });
            }
        );
    } else {
        setLocationError('Geolocation is not supported by this browser.');
    }
  }, [toast]);
  
  useEffect(() => {
    if(isCheckInModalOpen) {
        requestPermissions();
    } else {
        // Stop camera stream when modal is closed
        if (videoRef.current?.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [isCheckInModalOpen, requestPermissions]);

  const handleCaptureSelfie = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        setSelfie(dataUrl);
      }
    }
  };


  const handleConfirmCheckIn = () => {
    if (!selfie || !location) {
         toast({
            variant: 'destructive',
            title: 'Check-in Failed',
            description: 'Selfie and location are required for check-in.',
        });
        return;
    }
     // Here you would typically send the data to your backend
    console.log({
        selfie,
        location,
        checkInTime: new Date(),
    });
    
    setIsCheckedIn(true);
    setIsCheckInModalOpen(false);
    setSelfie(null); // Reset for next time
    toast({
      title: 'Successfully Checked In',
      description: 'Your attendance, selfie, and location have been recorded.',
    });
  }

  const handleCheckOut = () => {
    setIsCheckedIn(false);
    toast({
      title: 'Successfully Checked Out',
      description: `Your status has been updated.`,
    });
  };

  const userAttendanceLogs = initialAttendanceLogs.filter(log => log.userId === currentUser.id);
  const canCheckOut = isCheckedIn && isShiftOver;

  return (
    <div className="grid gap-6 lg:grid-cols-3 mt-4">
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
                {isCheckedIn ? (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                            <span tabIndex={0}>
                                <Button size="lg" onClick={handleCheckOut} disabled={!canCheckOut}>
                                    <LogOut className="mr-2 h-5 w-5" /> Check Out
                                </Button>
                            </span>
                            </TooltipTrigger>
                            {!canCheckOut && (
                            <TooltipContent>
                                <p>You can check out 1 hour after your shift ends.</p>
                            </TooltipContent>
                            )}
                        </Tooltip>
                    </TooltipProvider>
                ) : (
                    <Button size="lg" onClick={() => setIsCheckInModalOpen(true)}>
                         <LogIn className="mr-2 h-5 w-5" /> Check In
                    </Button>
                )}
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
                        <CalendarIcon className="h-4 w-4" />
                        <span>{currentDate}</span>
                    </div>
                </div>
             )}
          </CardContent>
        </Card>
        
        <Dialog open={isCheckInModalOpen} onOpenChange={setIsCheckInModalOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Check-in Confirmation</DialogTitle>
                    <DialogDescription>
                        Please take a selfie and confirm your location to check in.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    {hasCameraPermission === false && (
                        <Alert variant="destructive">
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>Please allow camera access to use this feature.</AlertDescription>
                        </Alert>
                    )}
                     <div className="relative aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center">
                        {selfie ? (
                           <Image src={selfie} alt="Your selfie" layout="fill" objectFit="cover" />
                        ) : (
                           <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline></video>
                        )}
                        <canvas ref={canvasRef} className="hidden"></canvas>
                     </div>
                     <div className="flex gap-2">
                        <Button onClick={handleCaptureSelfie} disabled={!hasCameraPermission || !!selfie} className="w-full">
                           <Camera className="mr-2 h-4 w-4" /> {selfie ? 'Retake Selfie' : 'Take Selfie'}
                        </Button>
                        {selfie && <Button onClick={() => setSelfie(null)} variant="outline">Clear</Button>}
                     </div>
                     <div className="p-3 bg-accent/50 rounded-md text-sm space-y-1">
                        <h4 className="font-semibold flex items-center gap-1"><MapPin className="h-4 w-4" /> Location</h4>
                        {locationError && <p className="text-destructive">{locationError}</p>}
                        {location ? (
                             <p>{`Lat: ${location.latitude.toFixed(5)}, Lon: ${location.longitude.toFixed(5)}`}</p>
                        ) : (
                             <p className="text-muted-foreground">Getting location...</p>
                        )}
                     </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsCheckInModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleConfirmCheckIn} disabled={!selfie || !location}>Confirm Check-in</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

      </div>
    </div>
  );
});

const ScheduleTab = memo(function ScheduleTab({ currentUser }: { currentUser: User }) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [scheduleData, setScheduleData] = useState(scheduleStore.data);

  useEffect(() => {
    const unsubscribe = scheduleStore.subscribe(() => {
      setScheduleData({ ...scheduleStore.data });
    });
    return unsubscribe;
  }, []);

  const colleagues = allUsers.filter(user => user.id !== currentUser.id && user.role === 'employee');

  const selectedDateString = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
  const myScheduleKey = `${currentUser.id}-${selectedDateString}`;
  const myShiftData = scheduleData[myScheduleKey];
  const myShift = myShiftData?.shift;
  const myJobdesk = myShiftData?.jobdesk;
  const shiftInfo = myShift && myShift !== 'Unassigned' && myShift !== 'Off' && myShift !== 'Cuti' ? shiftSchedules[myShift] : null;

  const colleaguesOnDuty = colleagues.map(colleague => {
      const key = `${colleague.id}-${selectedDateString}`;
      const colleagueShiftData = scheduleData[key];
      if (colleagueShiftData && colleagueShiftData.shift !== 'Off' && colleagueShiftData.shift !== 'Unassigned' && colleagueShiftData.shift !== 'Cuti') {
          return {
              ...colleague,
              shift: colleagueShiftData.shift,
              jobdesk: colleagueShiftData.jobdesk
          };
      }
      return null;
  }).filter((c): c is User & { shift: string; jobdesk?: Jobdesk } => c !== null);

  const isDayOff = !myShift || myShift === 'Off' || myShift === 'Unassigned' || myShift === 'Cuti';

  return (
    <div className="grid gap-6 md:grid-cols-2 mt-4">
        <div className="lg:col-span-1">
            <Card className="flex flex-col h-full">
                <CardHeader>
                    <CardTitle>My Schedule</CardTitle>
                    <CardDescription>This is your work schedule. Click a date to see details.</CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex justify-center items-center">
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        className="p-0"
                        classNames={{
                            month: "w-full space-y-4",
                            table: "w-full border-collapse",
                            head_row: "flex justify-around",
                            row: "flex w-full mt-2 justify-around",
                        }}
                    />
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1">
            {selectedDate && (
                <Card>
                    <CardHeader>
                        <CardTitle>Details for {format(selectedDate, 'PPP')}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {isDayOff ? (
                            <div className="flex flex-col items-center justify-center text-center p-8 bg-accent/50 h-full rounded-md">
                                <p className="text-lg font-semibold">{myShift === 'Cuti' ? 'You are on leave.' : 'You have a day off.'}</p>
                                <p className="text-muted-foreground">No schedule for this date.</p>
                            </div>
                        ) : (
                            <>
                                <div>
                                    <h3 className="font-semibold text-lg mb-2">Your Schedule</h3>
                                    <div className="p-4 bg-accent/50 rounded-md">
                                        <p className="font-bold text-primary">{myShift}</p>
                                        {shiftInfo && (
                                            <p className="text-muted-foreground">
                                                {`${String(shiftInfo.start.hour).padStart(2, '0')}:${String(shiftInfo.start.minute).padStart(2, '0')} - ${String(shiftInfo.end.hour).padStart(2, '0')}:${String(shiftInfo.end.minute).padStart(2, '0')}`}
                                            </p>
                                        )}
                                        {myJobdesk && (
                                          <p className="text-muted-foreground">
                                              Jobdesk: {myJobdesk}
                                          </p>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg mb-2">Colleagues on Duty</h3>
                                    <div className="space-y-4">
                                        {colleaguesOnDuty.length > 0 ? colleaguesOnDuty.map((colleague) => (
                                            <div key={colleague.id} className="flex items-center gap-4 p-3 bg-accent/50 rounded-md">
                                                <Avatar>
                                                    <AvatarImage src={colleague.avatarUrl} />
                                                    <AvatarFallback>{colleague.name.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-semibold">{colleague.name}</p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Shift: {colleague.shift}
                                                        {colleague.jobdesk && ` (Jobdesk: ${colleague.jobdesk})`}
                                                    </p>
                                                </div>
                                            </div>
                                        )) : <p className="text-sm text-muted-foreground">No other colleagues are on duty today.</p>}
                                    </div>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    </div>
  );
});

const LeaveTab = memo(function LeaveTab({ currentUser }: { currentUser: User }) {
  const [history, setHistory] = useState<LeaveRequest[]>([]);
  const [date, setDate] = useState<DateRange | undefined>();
  const [reason, setReason] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    // In a real app, fetch from API. For now, filter initial data.
    setHistory(initialLeaveRequests.filter(r => r.userId === currentUser.id));
  }, [currentUser.id]);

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
    
    // In a real app, this would be a POST request to an API
    const updatedHistory = [newRequest, ...history];
    setHistory(updatedHistory);
    
    setDate(undefined);
    setReason('');

    toast({
      title: 'Permintaan Terkirim',
      description: 'Permintaan cuti Anda telah berhasil dikirim.',
    });
  };

  const isDayDisabled = (day: Date) => day.getDay() !== 1 && day.getDay() !== 3 && day.getDay() !== 4;

  const handleDateSelect = (selectedRange: DateRange | undefined) => {
    if (selectedRange?.from && selectedRange?.to) {
      if (differenceInCalendarDays(selectedRange.to, selectedRange.from) > 1 || !isSameWeek(selectedRange.from, selectedRange.to, { weekStartsOn: 1 })) {
        toast({ variant: "destructive", title: "Pemilihan Tanggal Tidak Valid", description: "Anda hanya dapat memilih maksimal 2 hari berturut-turut dalam minggu yang sama." });
        setDate(undefined);
        return;
      }
    }
    setDate(selectedRange);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2 mt-4">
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
                <Button id="date" variant={"outline"} className="w-full justify-start text-left font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date?.from ? (date.to ? `${format(date.from, "LLL dd, y")} - ${format(date.to, "LLL dd, y")}` : format(date.from, "LLL dd, y")) : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar initialFocus mode="range" defaultMonth={date?.from} selected={date} onSelect={handleDateSelect} numberOfMonths={2} disabled={[{ before: addDays(new Date(), 1) }, isDayDisabled]}/>
              </PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Textarea id="reason" placeholder="Please provide a brief reason for your leave..." value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
          <Button className="w-full" onClick={handleSubmit}><Send className="mr-2 h-4 w-4" /> Submit Request</Button>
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
                  <TableCell><Badge variant={request.status === 'Approved' ? 'secondary' : request.status === 'Pending' ? 'outline' : 'destructive'}>{request.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
});

const SwapTab = memo(function SwapTab({ currentUser }: { currentUser: User }) {
  const [yourShiftDate, setYourShiftDate] = useState<Date | undefined>();
  const [theirShiftDate, setTheirShiftDate] = useState<Date | undefined>();
  const [colleagueId, setColleagueId] = useState<string | undefined>();
  const [history, setHistory] = useState<SwapRequest[]>([]);
  const { toast } = useToast();
  const tomorrow = addDays(new Date(), 1);

  const colleagues = allUsers.filter(u => u.role === 'employee' && u.id !== currentUser.id);

  useEffect(() => {
    // In a real app, fetch from API. For now, filter initial data.
    setHistory(initialSwapRequests.filter(r => r.requestingUserId === currentUser.id || r.requestedUserId === currentUser.id));
  }, [currentUser.id]);

  const handleSendRequest = () => {
    const selectedColleague = colleagues.find(c => c.id === colleagueId);
    if (!yourShiftDate || !theirShiftDate || !selectedColleague) {
      toast({ variant: 'destructive', title: 'Gagal Mengirim Permintaan', description: 'Silakan isi semua kolom sebelum mengirim.' });
      return;
    }

    const newRequest: SwapRequest = {
      id: `sw${history.length + 10}`,
      requestingUserId: currentUser.id,
      requestingUserName: currentUser.name,
      requestedUserId: selectedColleague.id,
      requestedUserName: selectedColleague.name,
      requestingUserShift: { date: yourShiftDate, shift: 'Morning' },
      requestedUserShift: { date: theirShiftDate, shift: 'Afternoon' },
      status: 'Pending',
    };
    
    // In a real app, this would be a POST request to an API
    const updatedHistory = [newRequest, ...history];
    setHistory(updatedHistory);

    setYourShiftDate(undefined);
    setTheirShiftDate(undefined);
    setColleagueId(undefined);

    toast({ title: 'Permintaan Terkirim', description: 'Permintaan pertukaran Anda telah berhasil dikirim.' });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2 mt-4">
      <Card>
        <CardHeader>
          <CardTitle>Minta Tukar Jadwal</CardTitle>
          <CardDescription>Usulkan pertukaran shift dengan rekan kerja.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label>Shift Anda untuk Ditukar</Label>
              <Popover>
                  <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal mt-2">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {yourShiftDate ? format(yourShiftDate, 'PPP') : <span>Pilih tanggal shift Anda</span>}
                  </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={yourShiftDate} onSelect={setYourShiftDate} disabled={{ before: tomorrow }} />
                  </PopoverContent>
              </Popover>
            </div>
            <div>
              <Label>Rekan Kerja untuk Diajak Tukar</Label>
              <Select value={colleagueId} onValueChange={setColleagueId}>
                <SelectTrigger className="w-full mt-2"><SelectValue placeholder="Pilih rekan kerja" /></SelectTrigger>
                <SelectContent>
                  {colleagues.map(colleague => (<SelectItem key={colleague.id} value={colleague.id}>{colleague.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Shift Mereka untuk Ditukar</Label>
              <Popover>
                  <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal mt-2">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                       {theirShiftDate ? format(theirShiftDate, 'PPP') : <span>Pilih tanggal shift mereka</span>}
                  </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={theirShiftDate} onSelect={setTheirShiftDate} disabled={{ before: tomorrow }} />
                  </PopoverContent>
              </Popover>
            </div>
          </div>
          <Button className="w-full" onClick={handleSendRequest}><Replace className="mr-2 h-4 w-4" /> Kirim Permintaan Tukar</Button>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Pertukaran Saya</CardTitle>
          <CardDescription>Riwayat permintaan pertukaran Anda yang lalu dan yang tertunda.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dengan</TableHead>
                <TableHead>Tanggal Anda</TableHead>
                <TableHead>Tanggal Mereka</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.map(request => (
                <TableRow key={request.id}>
                  <TableCell>{request.requestedUserName}</TableCell>
                  <TableCell>{new Date(request.requestingUserShift.date).toLocaleDateString()}</TableCell>
                  <TableCell>{new Date(request.requestedUserShift.date).toLocaleDateString()}</TableCell>
                  <TableCell><Badge variant={request.status === 'Approved' ? 'secondary' : request.status === 'Pending' ? 'outline' : 'destructive'}>{request.status}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
});

export default function EmployeeDashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('currentUser');
    if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
        <div className="flex items-center justify-center h-screen">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  if (!currentUser) {
    return (
        <div className="flex items-center justify-center h-screen">
            <div>
                <p>Could not load user data. Please try logging in again.</p>
                <Button onClick={() => window.location.href = '/'}>Go to Login</Button>
            </div>
        </div>
    );
  }

  return (
    <Tabs defaultValue="dashboard" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
        <TabsTrigger value="schedule">My Schedule</TabsTrigger>
        <TabsTrigger value="leave">Leave Request</TabsTrigger>
        <TabsTrigger value="swap">Swap Request</TabsTrigger>
      </TabsList>
      <TabsContent value="dashboard">
        <DashboardTab currentUser={currentUser} />
      </TabsContent>
      <TabsContent value="schedule">
        <ScheduleTab currentUser={currentUser} />
      </TabsContent>
      <TabsContent value="leave">
        <LeaveTab currentUser={currentUser} />
      </TabsContent>
      <TabsContent value="swap">
        <SwapTab currentUser={currentUser} />
      </TabsContent>
    </Tabs>
  );
}
