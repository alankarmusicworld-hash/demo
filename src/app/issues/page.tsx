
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
import { Search } from 'lucide-react';
import { useState } from 'react';
import { useLibrary } from '@/context/library-provider';
import { format, parseISO } from 'date-fns';


export default function IssuesPage() {
    const { issuedBooks, returnBook, allBooks } = useLibrary();
    const [searchQuery, setSearchQuery] = useState('');

    const getBookAuthor = (isbn: string) => {
        const book = allBooks.find(b => b.isbn === isbn);
        return book ? book.author : 'N/A';
    }

    const filteredIssues = issuedBooks.filter(issue => 
        issue.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.isbn.toLowerCase().includes(searchQuery.toLowerCase()) ||
        getBookAuthor(issue.isbn).toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    const handleReturn = (transactionId: string) => {
      returnBook(transactionId);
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
            <CardTitle>Issues & Returns</CardTitle>
            <CardDescription>
              Track all currently issued books and manage returns.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <div className="flex justify-between items-center gap-4 mb-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <Input
                      placeholder="Search by book, author, student, or ISBN..."
                      className="pl-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
             </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">Sr. No.</TableHead>
                  <TableHead>Book Title</TableHead>
                  <TableHead className="hidden lg:table-cell">Author</TableHead>
                  <TableHead className="hidden lg:table-cell">ISBN</TableHead>
                  <TableHead className="hidden md:table-cell">Student</TableHead>
                  <TableHead className="hidden sm:table-cell">Issue Date</TableHead>
                  <TableHead className="hidden sm:table-cell">Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredIssues.map((issue, index) => (
                  <TableRow key={issue.transactionId}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">
                        <div>{issue.bookTitle}</div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">{getBookAuthor(issue.isbn)}</TableCell>
                    <TableCell className="hidden lg:table-cell">{issue.isbn}</TableCell>
                    <TableCell className="hidden md:table-cell">
                        <div>{issue.studentName}</div>
                        <div className="text-xs text-muted-foreground">{issue.studentId}</div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">{formatDate(issue.issueDate)}</TableCell>
                    <TableCell className="hidden sm:table-cell">{formatDate(issue.dueDate)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          issue.status === 'Overdue' ? 'destructive' : 'secondary'
                        }
                      >
                        {issue.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => handleReturn(issue.transactionId)}>
                        Mark Returned
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
