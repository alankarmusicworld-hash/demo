
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Book,
  BookOpen,
  CircleDollarSign,
  History,
  User,
  Calendar,
  LogOut,
  X,
  Library,
  PanelLeftClose,
  PanelRightClose
} from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { useAuth } from "@/context/auth-provider";
import { Button } from "./ui/button";
import { useLibrary } from "@/context/library-provider";
import { cn } from "@/lib/utils";


const studentNavItems = [
  { href: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/student/all-books", label: "All Books", icon: Book },
  { href: "/student/my-books", label: "My Books", icon: BookOpen },
  { href: "/student/reservations", label: "My Reservations", icon: Calendar },
  { href: "/student/fines", label: "My Fines", icon: CircleDollarSign },
  { href: "/student/fine-history", label: "Fine History", icon: History },
  { href: "/student/profile", label: "My Profile", icon: User },
];

export function StudentSidebarNav() {
  const pathname = usePathname();
  const { toggleSidebar, isCollapsed, toggleCollapse } = useSidebar();
  const { logout } = useAuth();
  const { settings } = useLibrary();

  const links = studentNavItems.map((item) => {
    const isActive = pathname === item.href;
      
    return (
        <li key={item.href}>
            <Link 
              href={item.href} 
              className={cn(
                "navlink",
                isActive && "active",
                isCollapsed && "justify-center"
              )}
              title={isCollapsed ? item.label : undefined}
              onClick={() => {
                if (window.innerWidth < 1024) {
                    toggleSidebar();
                }
              }}
            >
                <item.icon className="h-5 w-5 shrink-0" />
                <span className={cn("truncate", isCollapsed && "hidden")}>{item.label}</span>
            </Link>
        </li>
    );
  });

  return (
    <div className="flex h-full max-h-screen flex-col">
       <div className={cn(
          "flex h-16 items-center border-b shrink-0 transition-all duration-300",
          isCollapsed ? "px-2 justify-center" : "px-4 lg:px-6"
        )}>
        <Link href="/student/dashboard" className={cn("flex items-center gap-3 font-semibold", isCollapsed && "justify-center")}>
          <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground grid place-items-center shrink-0">
            <Library className="h-5 w-5" />
          </div>
          <div className={cn("flex flex-col", isCollapsed && "hidden")}>
            <span className="font-headline text-lg truncate">{settings.libraryName}</span>
            <div className="text-xs uppercase text-muted-foreground tracking-widest">Student Panel</div>
          </div>
        </Link>
         <Button variant="ghost" size="icon" className="ml-auto h-8 w-8 lg:hidden" onClick={toggleSidebar}>
            <X className="h-4 w-4" />
            <span className="sr-only">Close sidebar</span>
          </Button>
           <Button variant="ghost" size="icon" className="ml-auto h-8 w-8 hidden lg:block" onClick={toggleCollapse}>
            {isCollapsed ? <PanelRightClose className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
            <span className="sr-only">Toggle sidebar</span>
        </Button>
      </div>

      <nav className="p-4 overflow-y-auto flex-1">
        <ul className="space-y-1">{links}</ul>
      </nav>

      <div className="p-4 border-t mt-auto shrink-0 space-y-2">
        <button onClick={logout} className={cn("navlink w-full", isCollapsed && "justify-center")} title={isCollapsed ? "Logout" : undefined}>
            <LogOut className="shrink-0" />
            <span className={cn(isCollapsed && "hidden")}>Logout</span>
        </button>
      </div>
    </div>
  );
}
