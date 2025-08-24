'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { users, currentUser } from '@/lib/data';

const colleagues = users.filter(user => user.id !== currentUser.id && user.role === 'employee');

// Menambahkan shift untuk semua rekan kerja untuk kejelasan
const colleagueShifts: { [key: string]: 'Pagi' | 'Siang' | 'Malam' | 'Middle' } = {
    '3': 'Pagi',      // Bob
    '4': 'Siang',     // Charlie
    '5': 'Malam',     // Diana
    '6': 'Middle',    // Ethan
    '7': 'Pagi',      // Fiona
};

export default function EmployeeSchedulePage() {
    const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(new Date());

    const dayOfWeek = selectedDate?.getDay() ?? -1;
    const isWorkDay = dayOfWeek > 0 && dayOfWeek < 6;

    // Filter semua rekan kerja yang bertugas pada hari kerja
    const colleaguesOnDuty = isWorkDay ? colleagues.filter(c => colleagueShifts[c.id]) : [];
    const morningShiftColleagues = colleaguesOnDuty.filter(c => colleagueShifts[c.id] === 'Pagi');
    
    // Tentukan jobdesk untuk pengguna saat ini
    const currentUserJobdesk = morningShiftColleagues.length > 0 ? 'Handle WA' : 'Handle WA/Email';

  return (
    <div className="grid gap-6 md:grid-cols-2">
       <div className="lg:col-span-1">
            <Card className="flex flex-col h-full">
                <CardHeader>
                <CardTitle>Jadwal Saya</CardTitle>
                <CardDescription>Berikut adalah jadwal kerja Anda untuk bulan ini. Klik pada tanggal untuk melihat detail.</CardDescription>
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
                    components={{
                        DayContent: ({ date }) => {
                        const day = date.getDay();
                        if (day > 0 && day < 6) {
                            return <div className="text-xs text-primary mt-1">Pagi</div>;
                        }
                        if (day === 0 || day === 6){
                            return <div className="text-xs text-muted-foreground mt-1">Libur</div>;
                        }
                        return null;
                        },
                    }}
                    />
                </CardContent>
            </Card>
       </div>
       <div className="lg:col-span-1">
        {selectedDate && (
             <Card>
                <CardHeader>
                    <CardTitle>Detail untuk {selectedDate.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                   {isWorkDay ? (
                    <>
                        <div>
                            <h3 className="font-semibold text-lg mb-2">Jadwal Anda</h3>
                            <div className="p-4 bg-accent/50 rounded-md">
                                <p className="font-bold text-primary">Shift Pagi</p>
                                <p className="text-muted-foreground">09:00 - 17:00</p>
                                <p className="text-muted-foreground">
                                    Jobdesk: {currentUserJobdesk}
                                </p>
                            </div>
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg mb-2">Rekan Kerja yang Bertugas</h3>
                            <div className="space-y-4">
                                {colleaguesOnDuty.length > 0 ? colleaguesOnDuty.map((colleague, index) => {
                                    const shift = colleagueShifts[colleague.id];
                                    let jobdeskInfo = '';
                                    if (shift === 'Pagi') {
                                        // Jika ada lebih dari satu orang di shift pagi, bagi tugas
                                        if (morningShiftColleagues.length > 1) {
                                            const morningIndex = morningShiftColleagues.findIndex(c => c.id === colleague.id);
                                            // Pengguna saat ini handle WA, jadi rekan kerja pagi pertama handle Email
                                            jobdeskInfo = '(Jobdesk: Handle Email)';
                                        } else {
                                            // Jika hanya satu rekan kerja pagi, dia handle email
                                            jobdeskInfo = '(Jobdesk: Handle Email)';
                                        }
                                    }

                                    return (
                                    <div key={colleague.id} className="flex items-center gap-4 p-3 bg-accent/50 rounded-md">
                                        <Avatar>
                                            <AvatarImage src={colleague.avatarUrl} />
                                            <AvatarFallback>{colleague.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-semibold">{colleague.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                Shift: {shift} {jobdeskInfo}
                                            </p>
                                        </div>
                                    </div>
                                )}) : <p className="text-sm text-muted-foreground">Tidak ada rekan kerja lain yang bertugas hari ini.</p>}
                            </div>
                        </div>
                    </>
                   ) : (
                    <div className="flex flex-col items-center justify-center text-center p-8 bg-accent/50 h-full rounded-md">
                        <p className="text-lg font-semibold">Anda sedang libur.</p>
                        <p className="text-muted-foreground">Tidak ada jadwal untuk tanggal ini.</p>
                    </div>
                   )}
                </CardContent>
            </Card>
        )}
        </div>
    </div>
  );
}
