
'use client';

import { BookCopy, Users, BookUp, ShieldAlert, FileClock, Bookmark } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLibrary } from '@/context/library-provider';
import { useMemo } from 'react';

export default function DashboardStats() {
    const { allBooks, students, issuedBooks, fines, reservations } = useLibrary();

    const totalBooks = useMemo(() => allBooks.reduce((sum, book) => sum + book.copies, 0), [allBooks]);
    const activeMembers = useMemo(() => students.filter(s => s.role === 'student').length, [students]);

    const issuedToday = useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        return issuedBooks.filter(b => b.issueDate.split('/').reverse().join('-') === today).length;
    }, [issuedBooks]);

    const overdueBooks = useMemo(() => issuedBooks.filter(b => b.status === 'Overdue').length, [issuedBooks]);
    
    const pendingFines = useMemo(() => fines.filter(f => f.status === 'Pending Verification').length, [fines]);

    const activeReservations = useMemo(() => reservations.filter(r => r.status === 'Pending' || r.status === 'Available for pickup').length, [reservations]);


    const stats = [
        { title: "Total Books", value: totalBooks.toLocaleString(), icon: BookCopy, change: `<span class='text-emerald-600 dark:text-emerald-400'>${allBooks.length} unique titles</span>` },
        { title: "Active Members", value: activeMembers.toLocaleString(), icon: Users, change: "<span class='text-emerald-600 dark:text-emerald-400'>All student members</span>" },
        { title: "Overdue", value: overdueBooks.toLocaleString(), icon: ShieldAlert, change: "<span class='text-rose-600'>Auto-reminders enabled</span>" },
        { title: "Issued Today", value: issuedToday.toLocaleString(), icon: BookUp, change: "<span class='text-amber-600 dark:text-amber-400'>Peak hours 1–3 PM</span>" },
        { title: "Pending Fines", value: pendingFines.toLocaleString(), icon: FileClock, change: `<span class='text-blue-600 dark:text-blue-400'>Awaiting verification</span>` },
        { title: "Reservations", value: activeReservations.toLocaleString(), icon: Bookmark, change: "<span class='text-purple-600 dark:text-purple-400'>In queue for books</span>" }
    ];

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div 
                className="text-xs text-muted-foreground" 
                dangerouslySetInnerHTML={{ __html: stat.change }}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    );
}
