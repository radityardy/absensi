import Link from 'next/link';
import { Building, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm mx-auto shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="inline-flex items-center justify-center gap-2">
            <Building className="h-8 w-8 text-primary" />
            <CardTitle className="text-3xl font-bold">AttendanceZen</CardTitle>
          </div>
          <CardDescription>Enter your credentials to access your dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="m@example.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required />
            </div>
            <div className="flex flex-col space-y-2 pt-2">
              <Button asChild>
                <Link href="/dashboard/employee">
                  <LogIn className="mr-2 h-4 w-4" /> Login as Employee
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/dashboard/admin">
                  <LogIn className="mr-2 h-4 w-4" /> Login as Admin
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
