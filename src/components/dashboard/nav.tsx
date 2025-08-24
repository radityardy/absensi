'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building,
  CheckCircle,
  LayoutDashboard,
  Users,
  UserPlus,
  CalendarClock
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

export function Nav() {
  const pathname = usePathname();
  const isAdmin = pathname.includes('/admin');

  if (!isAdmin) {
    return null;
  }

  const navItems = adminNavItems;

  const getIsActive = (href: string) => {
    return pathname === href;
  }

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
            <SidebarMenuItem key={item.href + item.label}>
              <Link href={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={getIsActive(item.href)}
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
