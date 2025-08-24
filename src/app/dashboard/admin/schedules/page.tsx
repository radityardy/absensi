import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { users } from '@/lib/data';

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const shifts: ('Morning' | 'Afternoon' | 'Night' | 'Off')[] = ['Morning', 'Afternoon', 'Night', 'Off'];
const employeeUsers = users.filter(u => u.role === 'employee');

export default function AdminSchedulesPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Employee Schedules</CardTitle>
        <CardDescription>Manage weekly shifts for all employees. Changes are saved automatically.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[200px]">Employee</TableHead>
                {weekDays.map(day => (
                  <TableHead key={day} className="text-center">{day}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {employeeUsers.map(user => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-sm text-muted-foreground">{user.position}</div>
                  </TableCell>
                  {weekDays.map(day => (
                    <TableCell key={`${user.id}-${day}`} className="text-center">
                      <Select defaultValue={day === 'Sat' || day === 'Sun' ? 'Off' : 'Morning'}>
                        <SelectTrigger className="w-[120px] mx-auto">
                          <SelectValue placeholder="Select shift" />
                        </SelectTrigger>
                        <SelectContent>
                          {shifts.map(shift => (
                            <SelectItem key={shift} value={shift}>{shift}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
