
'use client';

import { useState } from 'react';
import { useLibrary } from '@/context/library-provider';
import { AppLayout } from '@/components/app-layout';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
import { Search, Filter, Trash2, MoreVertical, Pencil, BookUp, ScanLine, Upload } from 'lucide-react';
import { AddBookDialog } from '@/components/add-book-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { IssueBookDialog } from '@/components/issue-book-dialog';
import type { Book } from '@/context/library-provider';
import { useBookDialog } from '@/components/add-book-provider';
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
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth-provider';
import { ScanDialog } from '@/components/scan-dialog';
import { ImportBooksDialog } from '@/components/import-books-dialog';


const departments = [
  'Computer Science',
  'Electrical Engineering',
  'Electronics Engineering',
  'Information Technology',
  'General',
];
const years = [1, 2, 3, 4];
const semesters = [1, 2, 3, 4, 5, 6, 7, 8];

export default function CatalogPage() {
  const { allBooks, handleBookAdded, handleBookUpdated, handleBookIssued, handleBookDeleted, handleBulkBookAdd } = useLibrary();
  const { user } = useAuth();
  const { setIsOpen: setBookDialogIsOpen } = useBookDialog();
  const { toast } = useToast();


  const [searchQuery, setSearchQuery] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');
  const [publicationFilter, setPublicationFilter] = useState('');

  const [selectedDept, setSelectedDept] = useState('');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedSem, setSelectedSem] = useState<number | null>(null);
  
  const [isIssueBookOpen, setIsIssueBookOpen] = useState(false);
  const [isScanDialogOpen, setIsScanDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [bookToEdit, setBookToEdit] = useState<Book | undefined>(undefined);
  const [bookToIssue, setBookToIssue] = useState<Book | undefined>(undefined);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);


  const onBookAdded = (newBook: Book) => {
    handleBookAdded(newBook);
    setBookDialogIsOpen(false);
  };
  
  const onBookUpdated = (updatedBook: Book) => {
    handleBookUpdated(updatedBook);
    setBookToEdit(undefined);
    setBookDialogIsOpen(false);
  };
  
  const onBookIssued = (studentId: string, book: Book) => {
    if (!user) {
        toast({ title: "Error", description: "You must be logged in to issue a book.", variant: "destructive" });
        return;
    }
    handleBookIssued(studentId, book, user.name);
    setIsIssueBookOpen(false);
  }

  const handleOpenEditDialog = (book: Book) => {
    setBookToEdit(book);
    setBookDialogIsOpen(true);
  };

  const handleOpenIssueDialog = (book: Book) => {
    setBookToIssue(book);
    setIsIssueBookOpen(true);
  };

  const handleOpenAddDialog = () => {
    setBookToEdit(undefined);
    setBookDialogIsOpen(true);
  };

  const handleOpenDeleteDialog = (book: Book) => {
    setBookToDelete(book);
    setIsDeleteAlertOpen(true);
  };

  const confirmDelete = async () => {
    if (bookToDelete) {
      await handleBookDeleted(bookToDelete.isbn);
      setBookToDelete(null);
    }
    setIsDeleteAlertOpen(false);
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

  const filteredBooks = allBooks.filter((book) => {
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

  const departmentFilteredBooks = allBooks.filter((book) => {
    if (!selectedDept) return true; // Show all if no department is selected
    const deptMatch = book.department === selectedDept;
    const yearMatch = selectedYear ? book.year === selectedYear : true;
    const semMatch = selectedSem ? book.semester === selectedSem : true;
    return deptMatch && yearMatch && semMatch;
  });

  const renderBookTable = (books: Book[]) => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Book Title</TableHead>
          <TableHead className="hidden md:table-cell">Author</TableHead>
          <TableHead className="hidden lg:table-cell">Publication</TableHead>
          <TableHead className="hidden lg:table-cell">ISBN</TableHead>
          <TableHead className="hidden sm:table-cell">Category</TableHead>
          <TableHead className="text-center">Copies</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {books.map((book) => (
          <TableRow key={book.isbn}>
            <TableCell className="font-medium">
              {highlightText(book.title, searchQuery)}
            </TableCell>
            <TableCell className="hidden md:table-cell">
              {highlightText(book.author, authorFilter)}
            </TableCell>
            <TableCell className="hidden lg:table-cell">
              {highlightText(book.publication, publicationFilter)}
            </TableCell>
            <TableCell className="hidden lg:table-cell">
              {highlightText(book.isbn, searchQuery)}
            </TableCell>
            <TableCell className="hidden sm:table-cell">
              {book.category}
            </TableCell>
            <TableCell className="text-center">
              <Badge variant={book.available > 0 ? 'secondary' : 'outline'}>
                {book.available} / {book.copies}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
               <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => handleOpenEditDialog(book)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        <span>Edit</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={book.available === 0} onClick={() => handleOpenIssueDialog(book)}>
                        <BookUp className="mr-2 h-4 w-4" />
                        <span>Issue</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive" onClick={() => handleOpenDeleteDialog(book)}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Delete</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <AppLayout>
      <div className="p-4 md:p-6 space-y-6">
        <Card>
          <CardHeader className="bg-muted/30">
            <CardTitle>Library Catalog</CardTitle>
            <CardDescription>
              Browse, search, and manage all books in the library.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Tabs defaultValue="all">
              <div className="flex justify-between items-center mb-4">
                <TabsList>
                  <TabsTrigger value="all">All Books</TabsTrigger>
                  <TabsTrigger value="dept">Browse by Department</TabsTrigger>
                </TabsList>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={() => setIsImportDialogOpen(true)}>
                    <Upload className="mr-2 h-4 w-4" />
                    Import Books
                  </Button>
                  <Button onClick={handleOpenAddDialog}>Add New Book</Button>
                </div>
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
                  <Button variant="outline" onClick={() => setIsScanDialogOpen(true)}>
                    <ScanLine className="mr-2 h-4 w-4" />
                    Scan
                  </Button>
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
              <TabsContent value="dept" className="space-y-4">
                <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>Department</Label>
                    <Select
                      value={selectedDept}
                      onValueChange={(value) => {
                        setSelectedDept(value);
                        setSelectedYear(null);
                        setSelectedSem(null);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((dept) => (
                          <SelectItem key={dept} value={dept}>
                            {dept}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Year</Label>
                    <Select
                      value={selectedYear?.toString() ?? ''}
                      onValueChange={(value) => setSelectedYear(parseInt(value))}
                      disabled={!selectedDept}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Year" />
                      </SelectTrigger>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year} value={year.toString()}>
                            {`Year ${year}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                   <div className="space-y-2">
                    <Label>Semester</Label>
                    <Select
                      value={selectedSem?.toString() ?? ''}
                      onValueChange={(value) => setSelectedSem(parseInt(value))}
                      disabled={!selectedYear}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Semester" />
                      </SelectTrigger>
                      <SelectContent>
                        {semesters.map((sem) => (
                          <SelectItem key={sem} value={sem.toString()}>
                            {`Semester ${sem}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 self-end">
                     <Button className="w-full" onClick={() => {
                        setSelectedDept('');
                        setSelectedYear(null);
                        setSelectedSem(null);
                     }}>Clear Filters</Button>
                  </div>
                </div>
                {selectedDept ? renderBookTable(departmentFilteredBooks) : (
                    <div className="text-center py-12 text-muted-foreground">
                        <p>Please select a department to see the available books.</p>
                    </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        <AddBookDialog 
            onBookAdded={onBookAdded}
            onBookUpdated={onBookUpdated}
            bookToEdit={bookToEdit}
            setBookToEdit={setBookToEdit}
        />
        {bookToIssue && (
          <IssueBookDialog
            isOpen={isIssueBookOpen}
            setIsOpen={setIsIssueBookOpen}
            book={bookToIssue}
            onBookIssued={onBookIssued}
          />
        )}
        <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the book
                from the library catalog.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setBookToDelete(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
                Yes, delete book
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <ScanDialog isOpen={isScanDialogOpen} setIsOpen={setIsScanDialogOpen} />
        <ImportBooksDialog
            isOpen={isImportDialogOpen}
            setIsOpen={setIsImportDialogOpen}
            onImport={handleBulkBookAdd}
        />
      </div>
    </AppLayout>
  );
}
