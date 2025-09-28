
'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from './ui/input';
import type { Book } from '@/context/library-provider';
import { useToast } from '@/hooks/use-toast';
import { useLibrary } from '@/context/library-provider';
import { format, add } from 'date-fns';

interface IssueBookDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  book: Book;
  onBookIssued: (studentId: string, book: Book) => void;
}

export function IssueBookDialog({ isOpen, setIsOpen, book, onBookIssued }: IssueBookDialogProps) {
    const [studentId, setStudentId] = useState('');
    const [dueDate, setDueDate] = useState('');
    const { toast } = useToast();
    const { students, settings } = useLibrary();

    useEffect(() => {
      if(isOpen) {
        const newDueDate = add(new Date(), { days: settings.loanPeriod });
        setDueDate(format(newDueDate, 'yyyy-MM-dd'));
      }
    }, [isOpen, settings.loanPeriod]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const studentExists = students.some(s => s.id.toLowerCase() === studentId.toLowerCase());
        if (!studentId || !studentExists) {
            toast({
                variant: 'destructive',
                title: 'Invalid Student ID',
                description: 'Please enter a valid student ID that is registered in the system.',
            });
            return;
        }

        onBookIssued(studentId.toUpperCase(), book);

        setIsOpen(false);
        setStudentId('');
    };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) {
        setStudentId('');
      }
    }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Issue Book to "{book.title}"</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid md:grid-cols-2 gap-4 p-5">
              <Input id="studentId" value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="Member ID" required />
              <Input id="i_isbn" value={book.isbn} placeholder="Book ISBN" disabled />
              <Input id="i_due" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          </div>
          <DialogFooter>
             <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
            </DialogClose>
            <Button type="submit">Confirm Issue</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
