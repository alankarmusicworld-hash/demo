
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
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, Filter } from 'lucide-react';
import { useLibrary } from '@/context/library-provider';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth-provider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import type { Book } from '@/context/library-provider';

export default function AllBooksPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');
  const [publicationFilter, setPublicationFilter] = useState('');

  const { allBooks, issuedBooks, reservations, addReservation } = useLibrary();
  const { user } = useAuth();
  const { toast } = useToast();

  const currentStudentId = user?.id;

  if (!currentStudentId) return null;

  const getStatusForBook = (bookIsbn: string, availableCopies: number) => {
    const isIssuedToMe = issuedBooks.some(
      (b) => b.isbn === bookIsbn && b.studentId === currentStudentId && b.status !== 'Returned'
    );
    if (isIssuedToMe) {
      return { text: 'Issued to you', variant: 'destructive', action: null };
    }
    
    const isReservedByMe = reservations.some(
      (r) => r.bookIsbn === bookIsbn && r.studentId === currentStudentId && (r.status === 'Pending' || r.status === 'Available for pickup')
    );
    if (isReservedByMe) {
      const myReservation = reservations.find(r => r.bookIsbn === bookIsbn && r.studentId === currentStudentId)!;
      if (myReservation.status === 'Available for pickup') {
        return { text: 'Ready for Pickup', variant: 'secondary', action: 'issue' };
      }
      return { text: 'Reserved by you', variant: 'outline', action: null };
    }

    if (availableCopies > 0) {
      return { text: 'Available', variant: 'secondary', action: 'reserve' };
    } else {
      return { text: 'Unavailable', variant: 'outline', action: 'reserve' };
    }
  };
  
  const handleReserveClick = (isbn: string) => {
    addReservation(currentStudentId, isbn);
    toast({
      title: 'Book Reserved!',
      description: "You've been added to the queue. We'll notify you when it's ready for pickup.",
    });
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
  
  const filteredBooks = allBooks.filter(book => {
    const mainSearchMatch =
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.category.toLowerCase().includes(searchQuery.toLowerCase());

    const authorMatch = book.author
      .toLowerCase()
      .includes(authorFilter.toLowerCase());
    const publicationMatch = book.publication
      .toLowerCase()
      .includes(publicationFilter.toLowerCase());

    return mainSearchMatch && authorMatch && publicationMatch;
  });

  const departmentBooks = allBooks.filter(book => book.department === user?.department);

  const renderBookTable = (books: Book[]) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Book Title</TableHead>
          <TableHead className="hidden sm:table-cell">Author</TableHead>
          <TableHead>Availability</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {books.map((book) => {
          const statusInfo = getStatusForBook(book.isbn, book.available);
          return (
            <TableRow key={book.isbn}>
              <TableCell className="font-medium">
                <div>{highlightText(book.title, searchQuery)}</div>
                <div className="text-xs text-muted-foreground hidden lg:block">{highlightText(book.isbn, searchQuery)}</div>
              </TableCell>
              <TableCell className="hidden sm:table-cell">{highlightText(book.author, searchQuery)}</TableCell>
              <TableCell>
                 <Badge variant={statusInfo.variant as any}>{statusInfo.text}</Badge>
              </TableCell>
              <TableCell className="text-right">
                {statusInfo.action === 'reserve' ? (
                  <Button size="sm" onClick={() => handleReserveClick(book.isbn)}>Reserve</Button>
                ) : statusInfo.action === 'issue' ? (
                  <Button size="sm" variant="outline" disabled>Ready for Pickup</Button>
                ) : null}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  );

  return (
    <div className="p-4 md:p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Browse Library Books</CardTitle>
          <CardDescription>
            Search for books and reserve them online.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Tabs defaultValue="all">
            <div className="flex justify-between items-center mb-4">
              <TabsList>
                <TabsTrigger value="all">All Books</TabsTrigger>
                <TabsTrigger value="dept">My Department Books</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="all" className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <Input
                    placeholder="Search by title, ISBN, category..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Filter className="mr-2 h-4 w-4" />
                      Filter
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64 p-2" align="end">
                    <DropdownMenuLabel>Apply Filters</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="author-filter">Author</Label>
                        <Input
                          id="author-filter"
                          placeholder="Filter by author..."
                          value={authorFilter}
                          onChange={(e) => setAuthorFilter(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="publication-filter">Publication</Label>
                        <Input
                          id="publication-filter"
                          placeholder="Filter by publication..."
                          value={publicationFilter}
                          onChange={(e) =>
                            setPublicationFilter(e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              {renderBookTable(filteredBooks)}
            </TabsContent>
            <TabsContent value="dept">
              {renderBookTable(departmentBooks)}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
