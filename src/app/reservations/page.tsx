
'use client';

import { AppLayout } from '@/components/app-layout';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useLibrary } from '@/context/library-provider';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';

export default function AdminReservationsPage() {
  const { reservations, students, allBooks, cancelReservation } = useLibrary();
  const { toast } = useToast();
  const [reservationToCancel, setReservationToCancel] = useState<string | null>(null);

  const getStudentInfo = (studentId: string) => {
    const student = students.find((s) => s.id === studentId);
    return {
      name: student?.name || 'Unknown Student',
      department: student?.department || 'Unknown Dept.',
    };
  };

  const getBookTitle = (isbn: string) => {
    return allBooks.find((b) => b.isbn === isbn)?.title || 'Unknown Book';
  };
  
  const openCancelDialog = (reservationId: string) => {
    setReservationToCancel(reservationId);
  }
  
  const handleCancelReservation = () => {
    if (reservationToCancel) {
      cancelReservation(reservationToCancel);
      toast({
        title: 'Reservation Cancelled',
        description: 'The book reservation has been successfully cancelled.',
      });
      setReservationToCancel(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Available for pickup':
        return <Badge variant="secondary">Available for Pickup</Badge>;
      case 'Pending':
        return <Badge variant="outline">Pending</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };
  
  const reservationQueues = useMemo(() => {
    const queues: { [bookIsbn: string]: any[] } = {};
    reservations
      .filter(r => r.status === 'Pending')
      .sort((a, b) => new Date(a.requestDate).getTime() - new Date(b.requestDate).getTime())
      .forEach(res => {
        if (!queues[res.bookIsbn]) {
          queues[res.bookIsbn] = [];
        }
        queues[res.bookIsbn].push({ ...res, priority: queues[res.bookIsbn].length + 1 });
      });
    return queues;
  }, [reservations]);

  const activeReservations = useMemo(() => {
    return reservations
      .filter(r => r.status !== 'Fulfilled' && r.status !== 'Cancelled')
      .map(r => {
        if (r.status === 'Pending') {
          const queue = reservationQueues[r.bookIsbn] || [];
          const userInQueue = queue.find(item => item.reservationId === r.reservationId);
          return { ...r, priority: userInQueue ? userInQueue.priority : 0 };
        }
        return { ...r, priority: 0 };
      })
      .sort((a, b) => {
        if (a.bookIsbn < b.bookIsbn) return -1;
        if (a.bookIsbn > b.bookIsbn) return 1;
        if (a.status.includes('Available')) return -1;
        if (b.status.includes('Available')) return 1;
        return a.priority - b.priority;
      });
  }, [reservations, reservationQueues]);

  const getPriorityText = (priority: number) => {
    if (priority === 0) return 'N/A';
    if (priority === 1) return <Badge variant="destructive">1 (High)</Badge>
    if (priority <= 3) return <Badge variant="secondary"> {`${priority} (Medium)`} </Badge>
    return <Badge variant="outline">{`${priority} (Low)`}</Badge>
  };

  const formatDate = (dateString: string) => {
    try {
        return format(parseISO(dateString), 'dd/MM/yyyy');
    } catch {
        return dateString;
    }
  }

  return (
    <AppLayout>
      <div className="p-4 md:p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Book Reservations</CardTitle>
            <CardDescription>
              Manage all current book reservations from students.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Book Title</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead className="hidden lg:table-cell">Department</TableHead>
                  <TableHead className="hidden sm:table-cell">Reservation Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Priority</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeReservations.length > 0 ? activeReservations.map((res) => {
                  const studentInfo = getStudentInfo(res.studentId);
                  return (
                  <TableRow key={res.reservationId}>
                    <TableCell className="font-medium">
                      {getBookTitle(res.bookIsbn)}
                    </TableCell>
                    <TableCell>{studentInfo.name}</TableCell>
                    <TableCell className="hidden lg:table-cell">{studentInfo.department}</TableCell>
                    <TableCell className="hidden sm:table-cell">{formatDate(res.requestDate)}</TableCell>
                    <TableCell>{getStatusBadge(res.status)}</TableCell>
                    <TableCell className="hidden md:table-cell">{getPriorityText(res.priority)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="destructive" size="sm" onClick={() => openCancelDialog(res.reservationId)}>
                        Cancel
                      </Button>
                    </TableCell>
                  </TableRow>
                )}) : (
                    <TableRow>
                        <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                            There are no active reservations.
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        
        <AlertDialog open={!!reservationToCancel} onOpenChange={(open) => !open && setReservationToCancel(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action will cancel the reservation. This cannot be undone, and the student will lose their spot in the queue.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setReservationToCancel(null)}>Back</AlertDialogCancel>
              <AlertDialogAction onClick={handleCancelReservation} className="bg-destructive hover:bg-destructive/90">
                Yes, cancel reservation
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AppLayout>
  );
}
