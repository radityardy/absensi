import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Bot, Check, Info, X } from 'lucide-react';
import { leaveRequests, swapRequests } from '@/lib/data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

const pendingLeave = leaveRequests.filter(r => r.status === 'Pending');
const pendingSwaps = swapRequests.filter(r => r.status === 'Pending');

export default function AdminApprovalsPage() {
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
                  <Button variant="outline" size="sm"><X className="h-4 w-4 mr-1" /> Reject</Button>
                  <Button size="sm"><Check className="h-4 w-4 mr-1" /> Approve</Button>
                </div>
              </CardContent>
            </Card>
          ))}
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
                  <Button variant="outline" size="sm"><X className="h-4 w-4 mr-1" /> Reject</Button>
                  <Button size="sm"><Check className="h-4 w-4 mr-1" /> Approve</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </TabsContent>
    </Tabs>
  );
}
