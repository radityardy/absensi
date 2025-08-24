'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building,
  Calendar,
  CalendarClock,
  CheckCircle,
  LayoutDashboard,
  Plane,
  Replace,
  Users,
  UserPlus
} from 'lucide-react';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';

const adminNavItems = [
  { href: '/dashboard/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/admin/employees', icon: UserPlus, label: 'Employees' },
  { href: '/dashboard/admin/schedules', icon: CalendarClock, label: 'Schedules' },
  { href: '/dashboard/admin/attendance', icon: Users, label: 'Attendance' },
  { href: '/dashboard/admin/approvals', icon: CheckCircle, label: 'Approvals' },
];

const employeeNavItems = [
  { href: '/dashboard/employee', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/employee/schedule', icon: Calendar, label: 'My Schedule' },
  { href: '/dashboard/employee/leave', icon: Plane, label: 'Leave Request' },
  { href: '/dashboard/employee/swap', icon: Replace, label: 'Swap Request' },
];

export function Nav() {
  const pathname = usePathname();
  const isAdmin = pathname.includes('/admin');
  const navItems = isAdmin ? adminNavItems : employeeNavItems;

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Building className="h-8 w-8 text-primary" />
            <span className="text-xl font-semibold">AttendanceZen</span>
          </div>
        </SidebarHeader>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={isAdmin ? item.href : '/dashboard/employee'}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href || (item.href !== '/dashboard/admin' && item.href !== '/dashboard/employee' && pathname.startsWith(item.href))}
                  className="w-full"
                >
                  <span>
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <div className="p-2 text-center text-xs text-muted-foreground">
          © 2024 AttendanceZen
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
