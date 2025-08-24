'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { users, currentUser, shiftSchedules } from '@/lib/data';
import { format, isSameDay } from 'date-fns';
import { scheduleStore } from '@/lib/store';
import type { ScheduleData } from '@/lib/store';
import type { User, Jobdesk } from '@/lib/types';

const colleagues = users.filter(user => user.id !== currentUser.id && user.role === 'employee');

export default function EmployeeSchedulePage() {
    const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(new Date());
    const [scheduleData, setScheduleData] = React.useState<ScheduleData>(scheduleStore.data);

    React.useEffect(() => {
        const unsubscribe = scheduleStore.subscribe(() => {
            setScheduleData({ ...scheduleStore.data });
        });
        return unsubscribe;
    }, []);

    const selectedDateString = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
    const myScheduleKey = `${currentUser.id}-${selectedDateString}`;
    const myShiftData = scheduleData[myScheduleKey];
    const myShift = myShiftData?.shift;
    const myJobdesk = myShiftData?.jobdesk;
    const shiftInfo = myShift ? shiftSchedules[myShift] : null;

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
        <div className="grid gap-6 md:grid-cols-2">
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
                            components={{
                                DayContent: ({ date }) => {
                                    const dateString = format(date, 'yyyy-MM-dd');
                                    const key = `${currentUser.id}-${dateString}`;
                                    const dayShift = scheduleStore.data[key]?.shift;
                                    let content = null;
                                    if (dayShift && dayShift !== 'Unassigned') {
                                        content = dayShift;
                                    }

                                    if (content) {
                                      return <div className="text-xs text-primary mt-1">{content}</div>;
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
}
