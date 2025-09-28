'use client';

import { useState } from 'react';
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
import { useAuth } from '@/context/auth-provider';
import { useLibrary } from '@/context/library-provider';
import { format, parseISO } from 'date-fns';

export default function MyBooksPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();
  const { issuedBooks, allBooks } = useLibrary();

  const myIssuedBooks = issuedBooks.filter(
    (b) => b.studentId === user?.id && b.status !== 'Returned'
  );
  
  const getBookAuthor = (isbn: string) => {
    return allBooks.find(b => b.isbn === isbn)?.author || 'N/A';
  };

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

  const formatDate = (dateString: string) => {
    try {
        return format(parseISO(dateString), 'dd/MM/yyyy');
    } catch {
        return dateString;
    }
  };

  const filteredBooks = myIssuedBooks.filter(book => 
    book.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    book.isbn.toLowerCase().includes(searchQuery.toLowerCase()) ||
    getBookAuthor(book.isbn).toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 md:p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>My Books</CardTitle>
          <CardDescription>
            A list of all books you have currently borrowed from the library.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder="Search your issued books by title, author, or ISBN..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">Sr. No.</TableHead>
                <TableHead>Book Title</TableHead>
                <TableHead className="hidden md:table-cell">Author</TableHead>
                <TableHead className="hidden lg:table-cell">ISBN</TableHead>
                <TableHead className="hidden sm:table-cell">Issue Date</TableHead>
                <TableHead className="hidden sm:table-cell">Due Date</TableHead>
                <TableHead className="hidden md:table-cell">Issued By</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBooks.length > 0 ? filteredBooks.map((book, index) => (
                <TableRow key={book.transactionId}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell className="font-medium">
                    {highlightText(book.bookTitle, searchQuery)}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {highlightText(getBookAuthor(book.isbn), searchQuery)}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {highlightText(book.isbn, searchQuery)}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {formatDate(book.issueDate)}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {formatDate(book.dueDate)}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {book.issuedBy}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant={
                        book.status === 'Overdue' ? 'destructive' : 'secondary'
                      }
                    >
                      {book.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                        You have not issued any books.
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
