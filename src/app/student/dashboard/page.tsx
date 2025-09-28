

'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/context/auth-provider';
import { useLibrary } from '@/context/library-provider';
import { BookCheck, Clock, CircleDollarSign, Search, BookOpen, Calendar, History, User, Bell } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useNotificationPermission } from '@/hooks/use-notification';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { issuedBooks, fines } = useLibrary();
  const { notificationPermission } = useNotificationPermission();

  if (!user) return null;

  const myIssuedBooksCount = issuedBooks.filter(
    (b) => b.studentId === user.id && b.status !== 'Returned'
  ).length;

  const myOverdueBooksCount = issuedBooks.filter(
    (b) => b.studentId === user.id && b.status === 'Overdue'
  ).length;
  
  const myTotalFines = fines.filter(f => f.studentId === user.id && f.status === 'Unpaid').reduce((acc, fine) => acc + fine.amount, 0);

  const quickActions = [
      { href: "/student/all-books", label: "Browse Books", icon: Search },
      { href: "/student/my-books", label: "My Books", icon: BookOpen },
      { href: "/student/reservations", label: "Reservations", icon: Calendar },
      { href: "/student/fines", label: "Pay Fines", icon: CircleDollarSign },
      { href: "/student/fine-history", label: "Fine History", icon: History },
      { href: "/student/profile", label: "My Profile", icon: User },
  ]
  
  const handleEnableNotifications = () => {
    if (typeof window !== 'undefined') {
        window.open('https://support.google.com/chrome/answer/3220216', '_blank');
    }
  }


  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight">
          Welcome back, {user?.name.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground text-sm">Here's a summary of your library account.</p>
      </div>
      
      {notificationPermission === 'denied' && (
        <Card className="bg-amber-50 border-amber-200 dark:bg-amber-950 dark:border-amber-800">
            <CardHeader className="flex flex-row items-start gap-4">
                <Bell className="w-5 h-5 mt-1 text-amber-600 dark:text-amber-400" />
                <div>
                    <CardTitle className="text-amber-900 dark:text-amber-200 text-base">Enable Notifications</CardTitle>
                    <CardDescription className="text-amber-800 dark:text-amber-300">
                        Get reminders for due dates and fines. You've blocked notifications, please enable them in your browser settings.
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent>
                <Button variant="outline" size="sm" onClick={handleEnableNotifications}>
                    Learn How to Enable
                </Button>
            </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Books Issued</CardTitle>
              <BookCheck className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{myIssuedBooksCount}</div>
              <p className="text-xs text-muted-foreground">
                <Link href="/student/my-books" className="hover:underline text-primary">View my books</Link>
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Overdue Books</CardTitle>
              <Clock className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${myOverdueBooksCount > 0 ? 'text-destructive' : ''}`}>{myOverdueBooksCount}</div>
               <p className="text-xs text-muted-foreground">Check due dates to avoid fines</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Outstanding Fines</CardTitle>
              <CircleDollarSign className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${myTotalFines > 0 ? 'text-destructive' : ''}`}>₹{myTotalFines.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">
                 <Link href="/student/fines" className="hover:underline text-primary">Pay now</Link>
              </p>
            </CardContent>
          </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {quickActions.map(action => (
                <Link href={action.href} key={action.href} className="flex flex-col items-center justify-center p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors text-center">
                    <action.icon className="h-8 w-8 mb-2 text-primary" />
                    <span className="text-sm font-medium">{action.label}</span>
                </Link>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
