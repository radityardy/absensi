'use client';

import * as React from 'react';
import { addDays, format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar as CalendarIcon, Send, Replace } from 'lucide-react';
import { swapRequests, users, currentUser } from '@/lib/data';

const colleagues = users.filter(u => u.role === 'employee' && u.id !== currentUser.id);
const userSwapRequests = swapRequests.filter(r => r.requestingUserId === currentUser.id);

export default function EmployeeSwapPage() {
    const [yourShiftDate, setYourShiftDate] = React.useState<Date | undefined>();
    const [theirShiftDate, setTheirShiftDate] = React.useState<Date | undefined>();
    const tomorrow = addDays(new Date(), 1);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Request Schedule Swap</CardTitle>
          <CardDescription>Propose a shift swap with a colleague.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label>Your Shift to Swap</Label>
              <Popover>
                  <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal mt-2">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {yourShiftDate ? format(yourShiftDate, 'PPP') : <span>Select your shift date</span>}
                  </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                  <Calendar 
                    mode="single"
                    selected={yourShiftDate}
                    onSelect={setYourShiftDate}
                    disabled={{ before: tomorrow }}
                   />
                  </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label>Colleague to Swap With</Label>
              <Select>
                <SelectTrigger className="w-full mt-2">
                  <SelectValue placeholder="Select a colleague" />
                </SelectTrigger>
                <SelectContent>
                  {colleagues.map(colleague => (
                    <SelectItem key={colleague.id} value={colleague.id}>{colleague.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Their Shift to Swap</Label>
              <Popover>
                  <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal mt-2">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                       {theirShiftDate ? format(theirShiftDate, 'PPP') : <span>Select their shift date</span>}
                  </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={theirShiftDate}
                    onSelect={setTheirShiftDate}
                    disabled={{ before: tomorrow }}
                  />
                  </PopoverContent>
              </Popover>
            </div>
          </div>
          <Button className="w-full">
            <Replace className="mr-2 h-4 w-4" />
            Send Swap Request
          </Button>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>My Swap History</CardTitle>
          <CardDescription>Your past and pending swap requests.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>With</TableHead>
                <TableHead>Your Date</TableHead>
                <TableHead>Their Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {userSwapRequests.map(request => (
                <TableRow key={request.id}>
                  <TableCell>{request.requestedUserName}</TableCell>
                  <TableCell>{request.requestingUserShift.date.toLocaleDateString()}</TableCell>
                  <TableCell>{request.requestedUserShift.date.toLocaleDateString()}</TableCell>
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
