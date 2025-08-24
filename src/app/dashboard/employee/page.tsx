'use client';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Clock, Fingerprint, LogIn, LogOut } from 'lucide-react';
import { currentUser, leaveRequests, swapRequests } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';

export default function EmployeeDashboard() {
  const [isCheckedIn, setIsCheckedIn] = useState(true);
  const { toast } = useToast();

  const handleCheckInOut = () => {
    const newStatus = !isCheckedIn;
    setIsCheckedIn(newStatus);
    toast({
      title: `Successfully ${newStatus ? 'Checked In' : 'Checked Out'}`,
      description: `Your status has been updated.`,
    });
  };
  
  const userLeaveRequests = leaveRequests.filter(r => r.userId === currentUser.id);
  const userSwapRequests = swapRequests.filter(r => r.requestingUserId === currentUser.id);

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
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-lg">
              You are currently <span className="font-bold text-primary">{isCheckedIn ? 'Checked In' : 'Checked Out'}</span>.
            </div>
            <Button size="lg" onClick={handleCheckInOut}>
              {isCheckedIn ? <LogOut className="mr-2 h-5 w-5" /> : <LogIn className="mr-2 h-5 w-5" />}
              {isCheckedIn ? 'Check Out' : 'Check In'}
            </Button>
          </CardContent>
        </Card>
      </div>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Clock /> Today's Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Morning Shift</div>
            <div className="text-muted-foreground">09:00 AM - 05:00 PM</div>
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
                                        <TableCell>{req.startDate.toLocaleDateString()}</TableCell>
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
