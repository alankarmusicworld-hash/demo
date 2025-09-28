
"use client";

import { Bell, Search, Moon, Sun, LogOut, Menu } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/auth-provider";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { useNotificationPermission } from "@/hooks/use-notification";
import { useLibrary } from "@/context/library-provider";
import { formatDistanceToNow } from "date-fns";
import { ScrollArea } from "./ui/scroll-area";
import { cn } from "@/lib/utils";

export function DashboardHeader({ hideSearch }: { hideSearch?: boolean }) {
  const { toggleSidebar } = useSidebar();
  const { user, logout } = useAuth();
  const { userNotifications, markNotificationsAsRead } = useLibrary();
  const router = useRouter();
  const [isDark, setIsDark] = useState(false);
  const { requestPermission } = useNotificationPermission();
  
  const hasUnreadNotifications = useMemo(() => userNotifications.some(n => !n.isRead), [userNotifications]);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark ? 'dark' : 'light';
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
      setIsDark(true);
    } else {
      document.documentElement.classList.remove('dark');
      setIsDark(false);
    }
  };

  const getInitials = (name: string = '') => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  }
  
  const handleNotificationOpen = () => {
    if(hasUnreadNotifications && user) {
        markNotificationsAsRead(user.id);
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-sm border-b">
      <div className="h-16 flex items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={toggleSidebar}
        >
          <Menu className="h-6 w-6"/>
        </Button>
        
        <div className="flex-1" />
        
        <div className="flex items-center gap-2 ml-auto">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              title="Toggle theme"
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
            
            <DropdownMenu onOpenChange={(open) => open && handleNotificationOpen()}>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={requestPermission}
                        className="relative"
                    >
                        <Bell className="h-5 w-5" />
                        {hasUnreadNotifications && (
                            <span className="absolute top-2 right-2.5 block h-2 w-2 rounded-full bg-destructive ring-2 ring-background" />
                        )}
                        <span className="sr-only">Notifications</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                    <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <ScrollArea className="h-96">
                        {userNotifications.length > 0 ? (
                           userNotifications.map(notification => (
                             <DropdownMenuItem key={notification.id} className="flex items-start gap-3 whitespace-normal">
                                <div className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", !notification.isRead && "bg-primary")} />
                                <div className="space-y-1">
                                    <p className="font-medium">{notification.title}</p>
                                    <p className="text-sm text-muted-foreground">{notification.body}</p>
                                    <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(notification.date), { addSuffix: true })}</p>
                                </div>
                             </DropdownMenuItem>
                           ))
                        ) : (
                            <div className="p-4 text-center text-sm text-muted-foreground">
                                You have no notifications.
                            </div>
                        )}
                    </ScrollArea>
                </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-9 w-9">
                        <AvatarImage src={user?.photoUrl} alt={user?.name} />
                        <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <p className="font-semibold">{user?.name}</p>
                      <p className="text-xs text-muted-foreground font-normal capitalize">{user?.role}</p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {user?.role === 'student' && (
                        <DropdownMenuItem onClick={() => router.push('/student/profile')}>
                           My Profile
                        </DropdownMenuItem>
                    )}
                     <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Logout</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
