'use client';
import * as React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Bot, Check, Info, X } from 'lucide-react';
import { leaveRequests as initialLeaveRequests, swapRequests as initialSwapRequests } from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { scheduleStore } from '../schedules/page';
import { format, eachDayOfInterval } from 'date-fns';
import type { LeaveRequest, SwapRequest } from '@/lib/types';

export default function AdminApprovalsPage() {
  const { toast } = useToast();
  const [leaveRequests, setLeaveRequests] = React.useState<LeaveRequest[]>(initialLeaveRequests);
  const [swapRequests, setSwapRequests] = React.useState<SwapRequest[]>(initialSwapRequests);
  
  const pendingLeave = leaveRequests.filter(r => r.status === 'Pending');
  const pendingSwaps = swapRequests.filter(r => r.status === 'Pending');

  const handleLeaveRequest = (id: string, newStatus: 'Approved' | 'Rejected') => {
    const updatedRequests = leaveRequests.map(req => {
      if (req.id === id) {
        if (newStatus === 'Approved') {
          // Update schedule
          const dates = eachDayOfInterval({ start: req.startDate, end: req.endDate });
          scheduleStore.update(prev => {
            const newData = {...prev};
            dates.forEach(date => {
              const key = `${req.userId}-${format(date, 'yyyy-MM-dd')}`;
              newData[key] = { shift: 'Cuti', jobdesk: undefined };
            });
            return newData;
          });
        }
        return { ...req, status: newStatus };
      }
      return req;
    });
    setLeaveRequests(updatedRequests);
    toast({
      title: 'Request Updated',
      description: `Leave request has been ${newStatus.toLowerCase()}.`
    });
  };

  const handleSwapRequest = (id: string, newStatus: 'Approved' | 'Rejected') => {
    const updatedRequests = swapRequests.map(req => {
      if (req.id === id) {
        if (newStatus === 'Approved') {
          // Update schedule for both users
          scheduleStore.update(prev => {
            const newData = {...prev};
            const key1 = `${req.requestingUserId}-${format(req.requestingUserShift.date, 'yyyy-MM-dd')}`;
            const key2 = `${req.requestedUserId}-${format(req.requestedUserShift.date, 'yyyy-MM-dd')}`;
            
            const schedule1 = newData[key1];
            const schedule2 = newData[key2];

            newData[key1] = schedule2;
            newData[key2] = schedule1;
            
            return newData;
          });
        }
        return { ...req, status: newStatus };
      }
      return req;
    });
    setSwapRequests(updatedRequests);
     toast({
      title: 'Request Updated',
      description: `Swap request has been ${newStatus.toLowerCase()}.`
    });
  };


  return (
    <Tabs defaultValue="leave" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="leave">Leave Requests ({pendingLeave.length})</TabsTrigger>
        <TabsTrigger value="swap">Swap Requests ({pendingSwaps.length})</TabsTrigger>
      </TabsList>
      <TabsContent value="leave">
        <div className="grid gap-6 mt-4 md:grid-cols-2 lg:grid-cols-3">
          {pendingLeave.map(request => (
            <Card key={request.id}>
              <CardHeader>
                <div className="flex items-center gap-4">
                    <Avatar>
                        <AvatarImage src={`https://placehold.co/100x100.png`} />
                        <AvatarFallback>{request.userName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <CardTitle>{request.userName}</CardTitle>
                        <CardDescription>{`${request.startDate.toLocaleDateString()} - ${request.endDate.toLocaleDateString()}`}</CardDescription>
                    </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-sm mb-1">Reason:</h4>
                  <p className="text-sm text-muted-foreground p-3 bg-accent/50 rounded-md">{request.reason}</p>
                </div>
                <Separator />
                 <div className="space-y-2">
                    <h4 className="font-semibold text-sm flex items-center gap-2"><Bot className="h-4 w-4 text-primary" /> AI Assistant</h4>
                    <div className="text-sm text-muted-foreground p-3 bg-accent/50 rounded-md flex items-start gap-2">
                        <Info className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>Alice has a good attendance record and no overlapping leave. Approval is recommended.</span>
                    </div>
                    <Textarea placeholder="Ask AI for more details or to draft a response..." />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleLeaveRequest(request.id, 'Rejected')}><X className="h-4 w-4 mr-1" /> Reject</Button>
                  <Button size="sm" onClick={() => handleLeaveRequest(request.id, 'Approved')}><Check className="h-4 w-4 mr-1" /> Approve</Button>
                </div>
              </CardContent>
            </Card>
          ))}
           {pendingLeave.length === 0 && <p className="text-muted-foreground col-span-full text-center">No pending leave requests.</p>}
        </div>
      </TabsContent>
      <TabsContent value="swap">
       <div className="grid gap-6 mt-4 md:grid-cols-2 lg:grid-cols-3">
          {pendingSwaps.map(request => (
            <Card key={request.id}>
              <CardHeader>
                <CardTitle>Swap Request</CardTitle>
                 <CardDescription>{`From ${request.requestingUserName} to ${request.requestedUserName}`}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="font-semibold">{request.requestingUserName}'s Shift</p>
                        <p>{request.requestingUserShift.date.toLocaleDateString()}</p>
                        <p>{request.requestingUserShift.shift}</p>
                    </div>
                    <div>
                        <p className="font-semibold">{request.requestedUserName}'s Shift</p>
                        <p>{request.requestedUserShift.date.toLocaleDateString()}</p>
                        <p>{request.requestedUserShift.shift}</p>
                    </div>
                </div>
                <Separator />
                <div className="space-y-2">
                    <h4 className="font-semibold text-sm flex items-center gap-2"><Bot className="h-4 w-4 text-primary" /> AI Assistant</h4>
                    <div className="text-sm text-muted-foreground p-3 bg-accent/50 rounded-md flex items-start gap-2">
                        <Info className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>Both employees have compatible schedules for this swap. No conflicts detected.</span>
                    </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleSwapRequest(request.id, 'Rejected')}><X className="h-4 w-4 mr-1" /> Reject</Button>
                  <Button size="sm" onClick={() => handleSwapRequest(request.id, 'Approved')}><Check className="h-4 w-4 mr-1" /> Approve</Button>
                </div>
              </CardContent>
            </Card>
          ))}
           {pendingSwaps.length === 0 && <p className="text-muted-foreground col-span-full text-center">No pending swap requests.</p>}
        </div>
      </TabsContent>
    </Tabs>
  );
}
