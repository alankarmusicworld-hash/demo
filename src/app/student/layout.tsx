

'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SidebarProvider, Sidebar, useSidebar } from '@/components/ui/sidebar';
import { DashboardHeader } from '@/components/dashboard-header';
import { StudentSidebarNav } from '@/components/student-sidebar-nav';
import { useAuth } from '@/context/auth-provider';
import { cn } from '@/lib/utils';
import { useNotificationPermission } from '@/hooks/use-notification';


function StudentLayoutContent({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { isCollapsed } = useSidebar();
  useNotificationPermission();

  useEffect(() => {
    if (!loading) {
      if (!user || user.role !== 'student') {
        router.push('/login');
      }
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
      <div className="min-h-screen w-full bg-background text-foreground">
        <Sidebar side="left" title="Student Panel">
          <StudentSidebarNav />
        </Sidebar>
        <div className={cn(
            "flex flex-col flex-1 transition-[margin-left] duration-300",
            "lg:ml-[var(--sidebar-w)]",
            isCollapsed && "lg:ml-20"
          )}>
          <DashboardHeader />
          <main className="flex-1">
            {children}
          </main>
        </div>
      </div>
  );
}

export default function StudentLayout({ 
  children 
}: { 
  children: ReactNode 
}) {
    return (
        <SidebarProvider>
            <StudentLayoutContent>{children}</StudentLayoutContent>
        </SidebarProvider>
    )
}
