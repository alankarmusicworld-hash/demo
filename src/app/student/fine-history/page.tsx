
'use client';

import { Badge } from '@/components/ui/badge';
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
import { useLibrary, type Fine } from '@/context/library-provider';
import { useAuth } from '@/context/auth-provider';
import { format, parseISO } from 'date-fns';

export default function FineHistoryPage() {
  const { fines, issuedBooks, allBooks } = useLibrary();
  const { user } = useAuth();

  const currentStudentId = user?.id;

  const myPaidFines = fines
    .filter((f) => f.studentId === currentStudentId && f.status === 'Paid')
    .sort((a, b) => new Date(b.paymentDate || 0).getTime() - new Date(a.paymentDate || 0).getTime());

  const getBookDetails = (transactionId: string) => {
    const issue = issuedBooks.find(ib => ib.transactionId === transactionId);
    if (!issue) return { isbn: 'N/A', author: 'N/A' };
    const book = allBooks.find(b => b.isbn === issue.isbn);
    return {
      isbn: issue.isbn,
      author: book ? book.author : 'N/A',
    };
  };

  const getStatusBadge = (status: Fine['status']) => {
    switch (status) {
      case 'Paid':
        return <Badge variant="secondary">Paid</Badge>;
      case 'Unpaid':
        return <Badge variant="destructive">Unpaid</Badge>;
      case 'Pending Verification':
        return <Badge variant="outline">Pending Verification</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };
  
  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) return 'N/A';
    try {
        return format(parseISO(dateString), 'dd/MM/yyyy');
    } catch {
        return dateString;
    }
  }


  if (!currentStudentId) {
    return null; // Or a loading state
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Fine History</CardTitle>
          <CardDescription>
            Your complete history of paid fines.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Book</TableHead>
                <TableHead className="hidden lg:table-cell">Author</TableHead>
                <TableHead className="hidden lg:table-cell">ISBN</TableHead>
                <TableHead className="hidden md:table-cell">Payment Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="hidden sm:table-cell">Method</TableHead>
                <TableHead className="hidden sm:table-cell">Verified By</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myPaidFines.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    You have no paid fine history.
                  </TableCell>
                </TableRow>
              ) : (
                myPaidFines.map((fine) => {
                  const bookDetails = getBookDetails(fine.transactionId);
                  return (
                    <TableRow key={fine.fineId}>
                      <TableCell className="font-medium">{fine.bookTitle}</TableCell>
                      <TableCell className="hidden lg:table-cell">{bookDetails.author}</TableCell>
                      <TableCell className="hidden lg:table-cell font-mono">{bookDetails.isbn}</TableCell>
                      <TableCell className="hidden md:table-cell">{formatDate(fine.paymentDate)}</TableCell>
                      <TableCell>₹{fine.amount.toFixed(2)}</TableCell>
                      <TableCell className="hidden sm:table-cell">{fine.paymentMethod || 'N/A'}</TableCell>
                      <TableCell className="hidden sm:table-cell">{fine.verifiedBy || 'N/A'}</TableCell>
                      <TableCell className="text-right">{getStatusBadge(fine.status)}</TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
