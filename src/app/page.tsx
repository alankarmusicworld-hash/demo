
'use client';

import { AppLayout } from '@/components/app-layout';
import DashboardStats from '@/components/dashboard-stats';
import RecentActivityTable from '@/components/recent-activity-table';
import { Button } from '@/components/ui/button';
import { useMemberDialog } from '@/context/member-dialog-provider';
import { useRouter } from 'next/navigation';
import { AddMemberDialog } from '@/components/add-member-dialog';
import { useLibrary } from '@/context/library-provider';
import type { Student } from '@/context/library-provider';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useBookDialog } from '@/components/add-book-provider';
import { IssueBookDialog } from '@/components/issue-book-dialog';
import { useState } from 'react';
import type { Book } from '@/context/library-provider';
import { useAuth } from '@/context/auth-provider';
import { useToast } from '@/hooks/use-toast';


export default function Home() {
  const { setIsOpen: setMemberDialogIsOpen } = useMemberDialog();
  const { handleMemberAdded, allBooks, handleBookIssued, handleBookAdded, handleBookUpdated, settings, issuedBooks } = useLibrary();
  const router = useRouter();

  const [isIssueBookOpen, setIsIssueBookOpen] = useState(false);
  const [bookToIssue, setBookToIssue] = useState<Book | undefined>(undefined);
  const { user } = useAuth();
  const { toast } = useToast();

  const [bookToEdit, setBookToEdit] = useState<Book | undefined>(undefined);
  const { isOpen: isBookDialogOpen, setIsOpen: setBookDialogIsOpen } = useBookDialog();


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

  const totalBooksIssued = issuedBooks.length;
  const totalBooksReturned = issuedBooks.filter(b => b.status === 'Returned').length;

  const glanceItems = [
    `Loan Period: <b>${settings.loanPeriod} days</b>`,
    `Fine per Day: <b>${settings.currencySymbol}${settings.fineRate}</b>`,
    `Total Books Issued: <b>${totalBooksIssued}</b>`,
    `Total Books Returned: <b>${totalBooksReturned}</b>`,
  ];

  const onMemberAdded = (newMember: Student) => {
    handleMemberAdded(newMember);
    setMemberDialogIsOpen(false);
  };

  const handleOpenIssueDialog = () => {
    const availableBook = allBooks.find(book => book.available > 0);
    if(availableBook) {
      setBookToIssue(availableBook);
      setIsIssueBookOpen(true);
    } else {
      toast({
        title: "No Books Available",
        description: "There are no available books to issue.",
        variant: "destructive"
      });
    }
  }

  return (
    <AppLayout>
      <div className="p-4 md:p-6 space-y-6">
        <DashboardStats />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
              <h2 className="font-bold text-lg font-headline">Recent Issues</h2>
              <RecentActivityTable />
          </div>

          <div className="space-y-4">
             <h2 className="font-bold text-lg font-headline">At a glance</h2>
              <ul className="space-y-3">
                  {glanceItems.map((item, i) => (
                  <li
                      key={i}
                      className="p-3 rounded-xl bg-card border"
                      dangerouslySetInnerHTML={{ __html: item }}
                  />
                  ))}
              </ul>
          </div>
        </div>
        <AddMemberDialog onMemberAdded={onMemberAdded} />
        {bookToIssue && (
          <IssueBookDialog
            isOpen={isIssueBookOpen}
            setIsOpen={setIsIssueBookOpen}
            book={bookToIssue}
            onBookIssued={onBookIssued}
          />
        )}
      </div>
    </AppLayout>
  );
}
