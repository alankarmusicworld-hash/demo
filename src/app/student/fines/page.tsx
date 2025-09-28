
'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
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
import { PayFineDialog } from '@/components/pay-fine-dialog';
import { useLibrary, type Fine } from '@/context/library-provider';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth-provider';

export default function FinesPage() {
  const { fines, markFinesAsPending, issuedBooks, allBooks } = useLibrary();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isPayFineOpen, setIsPayFineOpen] = useState(false);

  const currentStudentId = user?.id;

  const myFines = fines.filter((f) => f.studentId === currentStudentId);
  const myUnpaidFines = myFines.filter(f => f.status === 'Unpaid' || f.status === 'Pending Verification');

  const totalUnpaid = myFines
    .filter((f) => f.status === 'Unpaid')
    .reduce((acc, f) => acc + f.amount, 0)
    .toFixed(2);

  const handlePaymentInitiated = (paymentMethod: 'UPI' | 'Cash') => {
    if(!currentStudentId) return;
    markFinesAsPending(currentStudentId, paymentMethod);
    setIsPayFineOpen(false);
    toast({
      title: 'Payment Submitted',
      description: 'Your payment is pending verification by the librarian.',
    });
  }
  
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
  }

  const getBookDetails = (transactionId: string) => {
    const issue = issuedBooks.find(ib => ib.transactionId === transactionId);
    if (!issue) return { isbn: 'N/A', author: 'N/A' };
    const book = allBooks.find(b => b.isbn === issue.isbn);
    return {
      isbn: issue.isbn,
      author: book ? book.author : 'N/A',
    };
  }

  if (!currentStudentId) {
    return null; // Or a loading state
  }

  return (
    <>
      <PayFineDialog
        isOpen={isPayFineOpen}
        setIsOpen={setIsPayFineOpen}
        totalAmount={totalUnpaid}
        onConfirmPayment={handlePaymentInitiated}
      />
      <div className="p-4 md:p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Pay Fines</CardTitle>
            <CardDescription>
              View and pay your outstanding fines.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Book Title & ISBN</TableHead>
                  <TableHead className="hidden md:table-cell">Author</TableHead>
                  <TableHead className="hidden sm:table-cell">Reason</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myUnpaidFines.length === 0 ? (
                   <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                        You have no outstanding fines. Keep up the good work!
                        </TableCell>
                    </TableRow>
                ) : (
                    myUnpaidFines.map((fine) => {
                        const bookDetails = getBookDetails(fine.transactionId);
                        return (
                        <TableRow key={fine.fineId}>
                            <TableCell className="font-medium">
                                <div>{fine.bookTitle}</div>
                                <div className="text-xs text-muted-foreground font-mono">{bookDetails.isbn}</div>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">{bookDetails.author}</TableCell>
                            <TableCell className="hidden sm:table-cell">
                            {fine.reason}
                            </TableCell>
                            <TableCell>₹{fine.amount.toFixed(2)}</TableCell>
                            <TableCell className="text-right">
                                {getStatusBadge(fine.status)}
                            </TableCell>
                        </TableRow>
                        )
                    })
                )}
              </TableBody>
            </Table>
            <div className="mt-6 flex justify-end items-center gap-4">
              <div className="text-lg font-bold">
                Total Due: ₹{totalUnpaid}
              </div>
              <Button
                disabled={totalUnpaid === '0.00'}
                onClick={() => setIsPayFineOpen(true)}
              >
                Pay All Dues
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
