'use client';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserNav } from '@/components/dashboard/user-nav';
import { usePathname } from 'next/navigation';
import React from 'react';
import type { User } from '@/lib/types';

export function Header() {
  const pathname = usePathname();
  const [user, setUser] = React.useState<User | null>(null);

  React.useEffect(() => {
     if (typeof window !== 'undefined') {
        const storedUser = sessionStorage.getItem('currentUser');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
     }
  }, []); 

  const isEmployeeDashboard = !pathname.includes('/admin')

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-card/80 px-4 backdrop-blur-sm sm:h-16 sm:px-6">
      {!isEmployeeDashboard && <SidebarTrigger className="md:hidden" />}
      <div className="flex-1">
        <h1 className="text-lg font-semibold capitalize md:text-xl">
          {pathname.split('/').pop()?.replace('-', ' ') || 'Dashboard'}
        </h1>
      </div>
      {user && <UserNav user={user} />}
    </header>
  );
}
