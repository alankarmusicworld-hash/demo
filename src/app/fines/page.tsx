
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
import { Input } from '@/components/ui/input';
import { Search, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { useLibrary, type Fine } from '@/context/library-provider';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/context/auth-provider';
import { format, parseISO } from 'date-fns';

export default function FinesPage() {
  const { fines, students, issuedBooks, verifyFinePayment } = useLibrary();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();

  const getStudentName = (studentId: string) => {
    return students.find((s) => s.id === studentId)?.name || studentId;
  };
  
  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) return 'N/A';
    try {
        return format(parseISO(dateString), 'dd/MM/yyyy');
    } catch {
        return dateString;
    }
  }

  const getDueDate = (transactionId: string) => {
      const issue = issuedBooks.find(ib => ib.transactionId === transactionId);
      return issue ? formatDate(issue.dueDate) : 'N/A';
  }

  const handleVerifyPayment = (fineId: string) => {
    if (!user) return;
    verifyFinePayment(fineId, user.name);
    toast({
      title: 'Payment Verified',
      description: 'The fine has been marked as paid.',
    });
  };

  const filteredFines = fines.filter(
    (fine) =>
      getStudentName(fine.studentId).toLowerCase().includes(searchQuery.toLowerCase()) ||
      fine.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fine.bookTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const pendingVerificationFines = filteredFines.filter(f => f.status === 'Pending Verification');
  const unpaidFines = filteredFines.filter(f => f.status === 'Unpaid');
  const paidFines = filteredFines.filter(f => f.status === 'Paid');

  const renderFinesTable = (finesToRender: Fine[], tab: 'pending' | 'unpaid' | 'paid') => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[50px]">Sr. No.</TableHead>
          <TableHead>Student</TableHead>
          <TableHead className="hidden sm:table-cell">Book Title</TableHead>
          <TableHead className="hidden md:table-cell">Due Date</TableHead>
          <TableHead>Amount</TableHead>
          {tab === 'pending' && <TableHead className="hidden lg:table-cell">Method</TableHead>}
          {tab === 'paid' && <TableHead className="hidden lg:table-cell">Payment Date</TableHead>}
          {tab === 'paid' && <TableHead className="hidden lg:table-cell">Payment Mode</TableHead>}
          <TableHead className="text-right">Status / Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {finesToRender.length === 0 ? (
          <TableRow>
            <TableCell colSpan={tab === 'paid' ? 8 : 7} className="h-24 text-center">
              No fines in this category.
            </TableCell>
          </TableRow>
        ) : (
          finesToRender.map((fine, index) => (
            <TableRow key={fine.fineId}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>
                <div>{getStudentName(fine.studentId)}</div>
                <div className="text-xs text-muted-foreground">{fine.studentId}</div>
              </TableCell>
              <TableCell className="font-medium hidden sm:table-cell">{fine.bookTitle}</TableCell>
              <TableCell className="hidden md:table-cell">{getDueDate(fine.transactionId)}</TableCell>
              <TableCell>₹{fine.amount.toFixed(2)}</TableCell>
              {tab === 'pending' && <TableCell className="hidden lg:table-cell"><Badge variant="outline">{fine.paymentMethod}</Badge></TableCell>}
              {tab === 'paid' && <TableCell className="hidden lg:table-cell">{formatDate(fine.paymentDate)}</TableCell>}
              {tab === 'paid' && <TableCell className="hidden lg:table-cell"><Badge variant="outline">{fine.paymentMethod || 'N/A'}</Badge></TableCell>}
              <TableCell className="text-right">
                {tab === 'pending' ? (
                  <Button size="sm" onClick={() => handleVerifyPayment(fine.fineId)}>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Verify Payment
                  </Button>
                ) : tab === 'unpaid' ? (
                    <Badge variant='destructive'>{fine.status}</Badge>
                ) : (
                    <Badge variant='secondary'>{fine.status}</Badge>
                )}
              </TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );

  return (
    <AppLayout>
      <div className="p-4 md:p-6 space-y-6">
        <Card>
          <CardHeader className="bg-muted/30">
            <CardTitle>Manage Fines</CardTitle>
            <CardDescription>
              View and manage all outstanding and paid fines. Verify pending payments.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Tabs defaultValue="pending">
              <div className="flex justify-between items-center gap-4 mb-4">
                 <TabsList>
                    <TabsTrigger value="pending">Pending Verification ({pendingVerificationFines.length})</TabsTrigger>
                    <TabsTrigger value="unpaid">Unpaid ({unpaidFines.length})</TabsTrigger>
                    <TabsTrigger value="paid">Paid ({paidFines.length})</TabsTrigger>
                 </TabsList>
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <Input
                    placeholder="Search by student, book..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              <TabsContent value="pending">
                {renderFinesTable(pendingVerificationFines, 'pending')}
              </TabsContent>
              <TabsContent value="unpaid">
                {renderFinesTable(unpaidFines, 'unpaid')}
              </TabsContent>
               <TabsContent value="paid">
                {renderFinesTable(paidFines, 'paid')}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
