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
import { Calendar as CalendarIcon, Replace } from 'lucide-react';
import { swapRequests, users, currentUser } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import type { SwapRequest, User } from '@/lib/types';

const colleagues = users.filter(u => u.role === 'employee' && u.id !== currentUser.id);
const initialUserSwapRequests = swapRequests.filter(
  r => r.requestingUserId === currentUser.id || r.requestedUserId === currentUser.id
);

export default function EmployeeSwapPage() {
    const [yourShiftDate, setYourShiftDate] = React.useState<Date | undefined>();
    const [theirShiftDate, setTheirShiftDate] = React.useState<Date | undefined>();
    const [colleagueId, setColleagueId] = React.useState<string | undefined>();
    const [history, setHistory] = React.useState<SwapRequest[]>([]);
    const { toast } = useToast();
    const tomorrow = addDays(new Date(), 1);

    React.useEffect(() => {
        const storedData = localStorage.getItem('swapRequests');
        setHistory(storedData ? JSON.parse(storedData) : initialUserSwapRequests);
    }, []);

    const handleSendRequest = () => {
        const selectedColleague = colleagues.find(c => c.id === colleagueId);

        if (!yourShiftDate || !theirShiftDate || !selectedColleague) {
            toast({
                variant: 'destructive',
                title: 'Gagal Mengirim Permintaan',
                description: 'Silakan isi semua kolom sebelum mengirim.',
            });
            return;
        }

        const newRequest: SwapRequest = {
            id: `sw${history.length + 10}`,
            requestingUserId: currentUser.id,
            requestingUserName: currentUser.name,
            requestedUserId: selectedColleague.id,
            requestedUserName: selectedColleague.name,
            requestingUserShift: { date: yourShiftDate, shift: 'Morning' }, // Assuming a default shift
            requestedUserShift: { date: theirShiftDate, shift: 'Afternoon' }, // Assuming a default shift
            status: 'Pending',
        };
        
        const updatedHistory = [newRequest, ...history];
        setHistory(updatedHistory);
        localStorage.setItem('swapRequests', JSON.stringify(updatedHistory));
        window.dispatchEvent(new Event('storage')); // Notify other components

        // Reset form
        setYourShiftDate(undefined);
        setTheirShiftDate(undefined);
        setColleagueId(undefined);

        toast({
            title: 'Permintaan Terkirim',
            description: 'Permintaan pertukaran Anda telah berhasil dikirim.',
        });
    };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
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
              <Label>Rekan Kerja untuk Diajak Tukar</Label>
              <Select value={colleagueId} onValueChange={setColleagueId}>
                <SelectTrigger className="w-full mt-2">
                  <SelectValue placeholder="Pilih rekan kerja" />
                </SelectTrigger>
                <SelectContent>
                  {colleagues.map(colleague => (
                    <SelectItem key={colleague.id} value={colleague.id}>{colleague.name}</SelectItem>
                  ))}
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
          <Button className="w-full" onClick={handleSendRequest}>
            <Replace className="mr-2 h-4 w-4" />
            Kirim Permintaan Tukar
          </Button>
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
