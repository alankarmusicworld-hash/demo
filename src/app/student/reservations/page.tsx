
'use client';

import { useState } from 'react';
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
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useLibrary } from '@/context/library-provider';
import { useAuth } from '@/context/auth-provider';
import { format, parseISO } from 'date-fns';

export default function ReservationsPage() {
  const { reservations, allBooks, cancelReservation } = useLibrary();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const currentStudentId = user?.id;

  const myReservations = reservations.filter(
    (r) => r.studentId === currentStudentId && r.status !== 'Fulfilled' && r.status !== 'Cancelled'
  );
  
  const getBookInfo = (isbn: string) => {
    return allBooks.find(b => b.isbn === isbn) || { title: 'Unknown', author: 'Unknown', publication: 'Unknown' };
  }

  const highlightText = (text: string, query: string) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
      <>
        {parts.map((part, index) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <span key={index} className="bg-yellow-200 dark:bg-yellow-700">
              {part}
            </span>
          ) : (
            part
          )
        )}
      </>
    );
  };
  
  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return 'N/A';
    try {
        return format(parseISO(dateString), 'dd/MM/yyyy');
    } catch {
        return dateString;
    }
  }

  const filteredReservations = myReservations.filter(item => {
    const book = getBookInfo(item.bookIsbn);
    return book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.bookIsbn.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.publication.toLowerCase().includes(searchQuery.toLowerCase())
  }
  );
  
  if (!currentStudentId) return null;

  return (
    <div className="p-4 md:p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>My Book Reservations</CardTitle>
          <CardDescription>
            Books you have reserved. You will be notified when they are available.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder="Search your reservations by title, author, or ISBN..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Book Title</TableHead>
                <TableHead className="hidden md:table-cell">Author</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">Pickup By</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReservations.map((item) => {
                const book = getBookInfo(item.bookIsbn);
                return (
                  <TableRow key={item.reservationId}>
                    <TableCell className="font-medium">
                      <div>{highlightText(book.title, searchQuery)}</div>
                      <div className="text-xs text-muted-foreground hidden lg:block">{highlightText(item.bookIsbn, searchQuery)}</div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{highlightText(book.author, searchQuery)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status.includes('Available') ? 'secondary' : 'outline'
                        }
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{formatDate(item.pickupByDate)}</TableCell>
                    <TableCell className="text-right">
                      {item.status.includes('Available') ? (
                          <Button size="sm" disabled>Issue at Counter</Button>
                      ) : (
                          <Button variant="ghost" size="sm" onClick={() => cancelReservation(item.reservationId)}>Cancel</Button>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
               {filteredReservations.length === 0 && (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                            You have no active reservations.
                        </TableCell>
                    </TableRow>
                )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
