
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLibrary, type Student } from '@/context/library-provider';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { User as UserIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';

interface MemberDetailsDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  student: Student;
}

export function MemberDetailsDialog({ isOpen, setIsOpen, student }: MemberDetailsDialogProps) {
  const { issuedBooks } = useLibrary();

  const studentIssuedBooks = issuedBooks.filter(
    (book) => book.studentId === student.id && book.status !== 'Returned'
  );
  
  const getInitials = (name: string = '') => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  }

  const formatDate = (dateString: string) => {
    try {
        return format(parseISO(dateString), 'dd/MM/yyyy');
    } catch {
        return dateString;
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="items-center text-center">
          <Avatar className="w-24 h-24 mb-4">
            <AvatarImage src={student.photoUrl} alt={student.name} />
            <AvatarFallback className="text-3xl">
                {getInitials(student.name)}
            </AvatarFallback>
          </Avatar>
          <DialogTitle className="font-headline">{student.name}</DialogTitle>
          <DialogDescription>
            <span className="font-mono">{student.id}</span> | <span className="capitalize">{student.role}</span>
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div>
            <h4 className="font-medium mb-2 text-sm text-muted-foreground">Member Details</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm border rounded-lg p-3">
              <div className="font-semibold">Department:</div>
              <div>{student.department}</div>
              {student.year > 0 && (
                <>
                  <div className="font-semibold">Year:</div>
                  <div>{student.year}</div>
                </>
              )}
               {student.semester > 0 && (
                <>
                  <div className="font-semibold">Semester:</div>
                  <div>{student.semester}</div>
                </>
              )}
            </div>
          </div>
          <Separator />
          <div>
            <h4 className="font-medium mb-2 text-sm text-muted-foreground">Currently Issued Books</h4>
            {studentIssuedBooks.length > 0 ? (
              <div className="max-h-[30vh] overflow-y-auto border rounded-lg">
                  <Table>
                      <TableHeader>
                          <TableRow>
                          <TableHead>Book Title</TableHead>
                          <TableHead>Due Date</TableHead>
                          <TableHead>Status</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {studentIssuedBooks.map((issue) => (
                          <TableRow key={issue.transactionId}>
                              <TableCell>
                                  <div>{issue.bookTitle}</div>
                                  <div className="text-xs text-muted-foreground">{issue.isbn}</div>
                              </TableCell>
                              <TableCell>{formatDate(issue.dueDate)}</TableCell>
                              <TableCell>
                                  <Badge variant={issue.status === 'Overdue' ? 'destructive' : 'secondary'}>
                                      {issue.status}
                                  </Badge>
                              </TableCell>
                          </TableRow>
                          ))}
                      </TableBody>
                  </Table>
              </div>
            ) : (
              <div className="text-center py-8 text-sm text-muted-foreground border rounded-lg">
                <p>No books are currently issued to this student.</p>
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Close
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
