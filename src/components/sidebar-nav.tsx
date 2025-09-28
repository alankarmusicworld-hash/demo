
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Book,
  Users,
  Repeat,
  Clock,
  CircleDollarSign,
  LineChart,
  Settings,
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


const allNavItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/catalog", label: "Catalog", icon: Book },
  { href: "/members", label: "Members", icon: Users },
  { href: "/issues", label: "Issues/Returns", icon: Repeat },
  { href: "/reservations", label: "Reservations", icon: Clock },
  { href: "/fines", label: "Fines", icon: CircleDollarSign },
  { href: "/reports", label: "Reports", icon: LineChart, adminOnly: true },
  { href: "/settings", label: "Settings", icon: Settings, adminOnly: true },
];

export function SidebarNav() {
  const pathname = usePathname();
  const { toggleSidebar, isCollapsed, toggleCollapse } = useSidebar();
  const { user } = useAuth();
  const { settings } = useLibrary();

  const navItems = user?.role === 'admin' 
    ? allNavItems 
    : allNavItems.filter(item => !item.adminOnly);
  
  const panelName = user?.role === 'admin' ? 'Admin Panel' : 'Librarian Panel';

  const links = navItems.map((item) => {
    const isActive = pathname === item.href;
    return (
      <Link
        key={item.href}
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
    );
  });
  
  return (
    <div className="flex h-full max-h-screen flex-col">
      <div className={cn(
          "flex h-16 items-center border-b shrink-0 transition-all duration-300",
          isCollapsed ? "px-2 justify-center" : "px-4 lg:px-6"
        )}
      >
        <Link href="/" className={cn("flex items-center gap-3 font-semibold", isCollapsed && "justify-center")}>
          <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground grid place-items-center shrink-0">
            <Library className="h-5 w-5" />
          </div>
          <div className={cn("flex flex-col", isCollapsed && "hidden")}>
            <span className="font-headline text-lg truncate">{settings.libraryName}</span>
            <div className="text-xs uppercase text-muted-foreground tracking-widest">{panelName}</div>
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
      <div className={cn("flex-1 overflow-y-auto overflow-x-hidden p-4")}>
        <nav className="grid items-start text-sm font-medium space-y-1">
          {links}
        </nav>
      </div>
    </div>
  );
}
