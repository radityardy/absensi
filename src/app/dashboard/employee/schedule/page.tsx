'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';

export default function EmployeeSchedulePage() {
  return (
    <div className="flex justify-center">
      <Card className="w-full max-w-3xl">
        <CardHeader>
          <CardTitle>My Schedule</CardTitle>
          <CardDescription>Here is your work schedule for the month. Click on a date to see details.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md flex">
            <Calendar
              mode="single"
              selected={new Date()}
              className="p-0 flex-1"
              components={{
                DayContent: ({ date }) => {
                  const day = date.getDay();
                  if (day > 0 && day < 6) {
                    return <div className="text-xs text-primary mt-1">Morning</div>;
                  }
                  if (day === 0 || day === 6){
                    return <div className="text-xs text-muted-foreground mt-1">Off</div>;
                  }
                  return null;
                },
              }}
            />
          </div>
          <div className="mt-4 p-4 bg-accent/50 rounded-md">
            <h3 className="font-semibold">Legend</h3>
            <div className="flex items-center gap-4 mt-2 text-sm">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-primary/20 rounded-sm"></div><span>Work Day</span></div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-muted/50 rounded-sm"></div><span>Day Off</span></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
