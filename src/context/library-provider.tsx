

'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { format as formatDateFns, add, differenceInDays, parseISO } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, writeBatch, setDoc, updateDoc, deleteDoc, query, where, onSnapshot, Unsubscribe, orderBy } from "firebase/firestore";


export interface Book {
  isbn: string;
  title: string;
  author: string;
  publication: string;
  category: string;
  department: string;
  year: number;
  semester: number;
  copies: number;
  available: number;
}

export interface IssuedBook {
  transactionId: string;
  bookTitle: string;
  isbn: string;
  studentName: string;
  studentId: string;
  issueDate: string;
  dueDate: string;
  status: 'Issued' | 'Overdue' | 'Returned';
  issuedBy: string; // Name of admin/librarian who issued the book
}

export interface Student {
  id: string;
  name: string;
  role: 'student' | 'librarian' | 'admin';
  department: string;
  year: number;
  semester: number;
  password?: string;
  photoUrl?: string;
  fcmToken?: string;
}

export interface Reservation {
  reservationId: string;
  bookIsbn: string;
  studentId: string;
  status: 'Pending' | 'Available for pickup' | 'Fulfilled' | 'Cancelled';
  requestDate: string;
  notificationDate: string | null;
  pickupByDate: string | null;
}

export interface Fine {
  fineId: string;
  transactionId: string;
  studentId: string;
  bookTitle: string;
  amount: number;
  reason: string;
  status: 'Unpaid' | 'Pending Verification' | 'Paid';
  dateGenerated: string;
  paymentMethod?: 'UPI' | 'Cash';
  paymentDate?: string;
  verifiedBy?: string;
}

export interface UserNotification {
  id: string;
  studentId: string;
  title: string;
  body: string;
  date: string; // ISO string
  isRead: boolean;
  link?: string;
}

export interface LibrarySettings {
    fineRate: number;
    loanPeriod: number;
    maxBooks: number;
    libraryName: string;
    currencySymbol: string;
    upiId: string;
    qrCodeUrl: string;
}

const initialSettings: LibrarySettings = {
    fineRate: 5,
    loanPeriod: 14,
    maxBooks: 3,
    libraryName: "BiblioTech Pro",
    currencySymbol: "₹",
    upiId: "library@example",
    qrCodeUrl: "",
}


interface LibraryContextType {
  allBooks: Book[];
  issuedBooks: IssuedBook[];
  students: Student[];
  reservations: Reservation[];
  fines: Fine[];
  userNotifications: UserNotification[];
  settings: LibrarySettings,
  loading: boolean,
  handleBookAdded: (newBook: Book) => Promise<void>;
  handleBulkBookAdd: (newBooks: Book[]) => Promise<void>;
  handleBookUpdated: (updatedBook: Book) => Promise<void>;
  handleBookDeleted: (bookIsbn: string) => Promise<void>;
  handleBookIssued: (studentId: string, bookToIssue: Book, issuerName: string) => Promise<void>;
  returnBook: (transactionId: string) => Promise<void>;
  handleMemberAdded: (newMember: Student) => Promise<void>;
  handleMemberDeleted: (studentId: string) => Promise<void>;
  handleRoleUpdated: (studentId: string, newRole: 'student' | 'librarian' | 'admin') => Promise<void>;
  updateStudentProfile: (studentId: string, updates: Partial<Student>) => Promise<void>;
  addReservation: (studentId: string, bookIsbn: string) => Promise<void>;
  cancelReservation: (reservationId: string) => Promise<void>;
  markFinesAsPending: (studentId: string, paymentMethod: 'UPI' | 'Cash') => Promise<void>;
  verifyFinePayment: (fineId: string, verifierName: string) => Promise<void>;
  updateSettings: (newSettings: Partial<LibrarySettings>) => Promise<void>;
  fetchData: (forceSeed?: boolean) => Promise<void>;
  markNotificationsAsRead: (studentId: string) => Promise<void>;
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

// Use a consistent date format function
const formatDate = (date: Date) => formatDateFns(date, 'dd/MM/yyyy');

const initialBooks: Book[] = [
  {
    isbn: '9780132350884',
    title: 'Clean Code',
    author: 'Robert C. Martin',
    publication: 'Prentice Hall',
    category: 'Software Engineering',
    department: 'Computer Science',
    year: 2,
    semester: 4,
    copies: 6,
    available: 1,
  },
  {
    isbn: '9780262033848',
    title: 'Introduction to Algorithms',
    author: 'CLRS',
    publication: 'MIT Press',
    category: 'Computer Science',
    department: 'Computer Science',
    year: 1,
    semester: 2,
    copies: 3,
    available: 1,
  },
    {
    isbn: '9780321125217',
    title: 'Domain-Driven Design',
    author: 'Eric Evans',
    publication: 'Addison-Wesley',
    category: 'Software Engineering',
    department: 'Information Technology',
    year: 3,
    semester: 5,
    copies: 2,
    available: 2,
  },
  {
    isbn: '9780131103627',
    title: 'The C Programming Language',
    author: 'K&R',
    publication: 'Prentice Hall',
    category: 'Computer Science',
    department: 'Computer Science',
    year: 1,
    semester: 1,
    copies: 5,
    available: 0,
  },
    {
    title: 'The Lord of the Rings',
    author: 'J.R.R. Tolkien',
    publication: 'Allen & Unwin',
    isbn: '978-0618640157',
    category: 'Fantasy',
    department: 'General',
    year: 0,
    semester: 0,
    copies: 4,
    available: 1,
  },
  {
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    publication: 'T. Egerton, Whitehall',
    isbn: '978-1503290563',
    category: 'Romance',
    department: 'General',
    year: 0,
    semester: 0,
    copies: 2,
    available: 2,
  },
    {
    isbn: '9780134685991',
    title: 'Effective Java',
    author: 'Joshua Bloch',
    publication: 'Addison-Wesley',
    category: 'Software Engineering',
    department: 'Computer Science',
    year: 3,
    semester: 6,
    copies: 4,
    available: 4,
  },
  {
    isbn: '9780135957355',
    title: 'Structure and Interpretation of Computer Programs',
    author: 'Harold Abelson',
    publication: 'MIT Press',
    category: 'Computer Science',
    department: 'Computer Science',
    year: 2,
    semester: 3,
    copies: 3,
    available: 0,
  },
];

const initialStudents: Student[] = [
    { id: 'STU1001', name: 'Riya Sharma', role: 'student', department: 'Computer Science', year: 2, semester: 4, password: 'student', photoUrl: '', fcmToken: '' },
    { id: 'STU1002', name: 'Aman Verma', role: 'student', department: 'Information Technology', year: 3, semester: 5, password: 'student', photoUrl: '', fcmToken: '' },
    { id: 'STU1003', name: 'Priya Singh', role: 'librarian', department: 'Administration', year: 0, semester: 0, password: 'admin', photoUrl: '' },
    { id: 'STU1004', name: 'Admin User', role: 'admin', department: 'Administration', year: 0, semester: 0, password: 'admin', photoUrl: '' },
    { id: 'STU12345', name: 'John Doe', role: 'student', department: 'Electrical Engineering', year: 1, semester: 2, password: 'student', photoUrl: '', fcmToken: '' },
];

const initialIssuedBooks: IssuedBook[] = [
    {
      transactionId: 'TXN-0001',
      bookTitle: 'Clean Code',
      isbn: '9780132350884',
      studentName: 'Riya Sharma',
      studentId: 'STU1001',
      issueDate: '25/07/2024',
      dueDate: '08/08/2024',
      status: 'Issued',
      issuedBy: 'Priya Singh'
    },
    {
      transactionId: 'TXN-0002',
      bookTitle: 'Introduction to Algorithms',
      isbn: '9780262033848',
      studentName: 'Aman Verma',
      studentId: 'STU1002',
      issueDate: '10/07/2024',
      dueDate: '24/07/2024',
      status: 'Overdue',
      issuedBy: 'Admin User'
    },
];

const initialReservations: Reservation[] = [
    {
      reservationId: 'RES-0001',
      bookIsbn: '9780131103627', // The C Programming Language
      studentId: 'STU1001',
      status: 'Pending',
      requestDate: '28/07/2024',
      notificationDate: null,
      pickupByDate: null,
    },
];


const sendNotification = async (studentId: string, title: string, body: string, link?: string) => {
  try {
    // 1. Send push notification
    await fetch('/api/ai/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, title, body }),
    });

    // 2. Store notification in Firestore
    const notificationId = `NOTIF-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
    const notificationRef = doc(db, 'notifications', notificationId);
    const newNotification: UserNotification = {
      id: notificationId,
      studentId,
      title,
      body,
      date: new Date().toISOString(),
      isRead: false,
      link: link || '',
    };
    await setDoc(notificationRef, newNotification);

  } catch (error) {
    console.error("Failed to send or store notification:", error);
  }
};


export const LibraryProvider = ({ children }: { children: ReactNode }) => {
  const [allBooks, setAllBooks] = useState<Book[]>([]);
  const [issuedBooks, setIssuedBooks] = useState<IssuedBook[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [fines, setFines] = useState<Fine[]>([]);
  const [userNotifications, setUserNotifications] = useState<UserNotification[]>([]);
  const [settings, setSettings] = useState<LibrarySettings>(initialSettings);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  
  const fetchData = useCallback(async (forceSeed = false) => {
    // This function will now only handle the initial seeding if needed.
    // Real-time data is handled by the onSnapshot listeners in the useEffect.
    const settingsDoc = await getDocs(collection(db, "settings"));
    if (settingsDoc.empty || forceSeed) {
        console.log("No settings found or forceSeed is true. Seeding database...");
        const batch = writeBatch(db);
        initialBooks.forEach(book => {
            const docRef = doc(db, "books", book.isbn);
            batch.set(docRef, book);
        });
        initialStudents.forEach(student => {
            const docRef = doc(db, "students", student.id);
            batch.set(docRef, student);
        });
        initialIssuedBooks.forEach(issue => {
            const docRef = doc(db, "issuedBooks", issue.transactionId);
            batch.set(docRef, issue);
        });
        initialReservations.forEach(res => {
            const docRef = doc(db, "reservations", res.reservationId);
            batch.set(docRef, res);
        });
        const settingsRef = doc(db, "settings", "library");
        batch.set(settingsRef, initialSettings);

        await batch.commit();
        console.log("Database seeded successfully.");
    }
  }, []);

  const sendAdminNotification = useCallback(async (title: string, body: string, link?: string) => {
    const adminsAndLibrarians = students.filter(s => s.role === 'admin' || s.role === 'librarian');
    for (const admin of adminsAndLibrarians) {
        await sendNotification(admin.id, title, body, link);
    }
  }, [students]);


  useEffect(() => {
    // Check if we need to seed the database initially
    fetchData();

    setLoading(true);

    const unsubscribers: Unsubscribe[] = [];

    const handleError = (error: any, collectionName: string) => {
      console.error(`Error fetching ${collectionName}: `, error);
      if (error.code === 'permission-denied' || error.code === 'failed-precondition') {
          toast({ title: "Permission Error", description: `Could not connect to the ${collectionName} collection.`, variant: "destructive" });
      } else {
          toast({ title: "Error", description: `Could not fetch data for ${collectionName}.`, variant: "destructive" });
      }
    };
    
    unsubscribers.push(onSnapshot(collection(db, "books"), 
        (snapshot) => setAllBooks(snapshot.docs.map(doc => doc.data() as Book)),
        (error) => handleError(error, "books")
    ));

    unsubscribers.push(onSnapshot(collection(db, "students"), 
        (snapshot) => {
            const studentData = snapshot.docs.map(doc => doc.data() as Student);
            setStudents(studentData);

            // Once we have students, listen for the current user's notifications
            const currentUserStr = sessionStorage.getItem('currentUser');
            if (currentUserStr) {
                const currentUser = JSON.parse(currentUserStr);
                const q = query(collection(db, "notifications"), where("studentId", "==", currentUser.id));
                const unsubNotifications = onSnapshot(q,
                    (snapshot) => {
                        const notifications = snapshot.docs.map(doc => doc.data() as UserNotification);
                        // Sort on client side after fetching
                        notifications.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                        setUserNotifications(notifications);
                    },
                    (error) => handleError(error, "notifications")
                );
                unsubscribers.push(unsubNotifications);
            }
        },
        (error) => handleError(error, "students")
    ));

    unsubscribers.push(onSnapshot(collection(db, "issuedBooks"),
        (snapshot) => setIssuedBooks(snapshot.docs.map(doc => doc.data() as IssuedBook)),
        (error) => handleError(error, "issuedBooks")
    ));

    unsubscribers.push(onSnapshot(collection(db, "reservations"),
        (snapshot) => setReservations(snapshot.docs.map(doc => doc.data() as Reservation)),
        (error) => handleError(error, "reservations")
    ));

    unsubscribers.push(onSnapshot(collection(db, "fines"),
        (snapshot) => setFines(snapshot.docs.map(doc => doc.data() as Fine)),
        (error) => handleError(error, "fines")
    ));
    
    unsubscribers.push(onSnapshot(doc(db, "settings", "library"),
      (doc) => {
        if (doc.exists()) {
          setSettings(doc.data() as LibrarySettings);
        }
      },
      (error) => handleError(error, "settings")
    ));

    setLoading(false);

    // Cleanup function to unsubscribe from all listeners on component unmount
    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [fetchData, toast]);


  // Effect to update book statuses and generate fines daily
  useEffect(() => {
    if (loading) return;

    const updateStatusesAndFines = async () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const batch = writeBatch(db);
        let hasChanges = false;
        
        const currentFines = [...fines];
        const currentIssuedBooks = [...issuedBooks];

        for (const issue of currentIssuedBooks) {
            if (issue.status === 'Issued' || issue.status === 'Overdue') {
                let dueDate;
                try {
                   // DD/MM/YYYY to YYYY-MM-DD for parsing
                   dueDate = parseISO(issue.dueDate.split('/').reverse().join('-'));
                } catch(e) {
                   console.warn(`Invalid due date format for transaction ${issue.transactionId}: ${issue.dueDate}`);
                   continue;
                }
                
                const daysOver = differenceInDays(today, dueDate);
                const daysUntilDue = differenceInDays(dueDate, today);

                if (daysOver > 0 && issue.status === 'Issued') {
                    const issueRef = doc(db, "issuedBooks", issue.transactionId);
                    batch.update(issueRef, { status: 'Overdue' });
                    sendNotification(issue.studentId, 'Book Overdue', `Your book "${issue.bookTitle}" is now overdue.`);
                    await sendAdminNotification('Book Overdue', `"${issue.bookTitle}" issued to ${issue.studentName} is overdue.`, '/issues');
                    hasChanges = true;
                }
                
                if (daysUntilDue === 1) {
                    sendNotification(issue.studentId, 'Due Date Reminder', `Your book "${issue.bookTitle}" is due tomorrow.`);
                }


                if (daysOver > 0) {
                    const existingFine = currentFines.find(f => f.transactionId === issue.transactionId);
                    const calculatedAmount = daysOver * settings.fineRate;

                    if (existingFine) {
                        if (existingFine.status !== 'Paid' && existingFine.amount !== calculatedAmount) {
                            const fineRef = doc(db, "fines", existingFine.fineId);
                             batch.update(fineRef, {
                                amount: calculatedAmount,
                                reason: `Overdue by ${daysOver} day(s)`
                            });
                            hasChanges = true;
                        }
                    } else {
                        const fineId = `FINE-${issue.transactionId}`;
                        const fineRef = doc(db, "fines", fineId);
                        const newFine: Fine = {
                            fineId: fineId,
                            transactionId: issue.transactionId,
                            studentId: issue.studentId,
                            bookTitle: issue.bookTitle,
                            amount: calculatedAmount,
                            reason: `Overdue by ${daysOver} day(s)`,
                            status: 'Unpaid',
                            dateGenerated: formatDate(today),
                        };
                        batch.set(fineRef, newFine);
                        hasChanges = true;
                    }
                }
            }
        }
        
        if (hasChanges) {
           await batch.commit();
           // No need to call fetchData, onSnapshot will handle it.
        }
    };
    
    // Run this logic periodically (e.g., once when the app loads and data is ready)
    const timer = setTimeout(updateStatusesAndFines, 2000); // Run after initial load
    return () => clearTimeout(timer);
  }, [loading, settings.fineRate, issuedBooks, fines, sendAdminNotification]);


  const handleBookAdded = async (newBook: Book) => {
    try {
        await setDoc(doc(db, "books", newBook.isbn), newBook);
        // setAllBooks(prev => [...prev, newBook]); // Handled by onSnapshot
        toast({ title: "Success", description: "Book added successfully." });
    } catch(e) {
        console.error(e);
        toast({ title: "Error", description: "Failed to add book.", variant: "destructive" });
    }
  };

  const handleBulkBookAdd = async (newBooks: Book[]) => {
    const batch = writeBatch(db);
    newBooks.forEach((book) => {
      const docRef = doc(db, "books", book.isbn);
      batch.set(docRef, book);
    });

    try {
      await batch.commit();
      toast({
        title: "Import Successful",
        description: `${newBooks.length} books have been added to the catalog.`,
      });
    } catch (e) {
      console.error("Bulk book add failed:", e);
      toast({
        title: "Import Failed",
        description: "An error occurred while importing the books.",
        variant: "destructive",
      });
    }
  };
  
  const handleBookUpdated = async (updatedBook: Book) => {
    try {
        await updateDoc(doc(db, "books", updatedBook.isbn), updatedBook);
        // setAllBooks(prev => prev.map(book => book.isbn === updatedBook.isbn ? updatedBook : book)); // Handled by onSnapshot
        toast({ title: "Success", description: "Book updated successfully." });
    } catch (e) {
        console.error(e);
        toast({ title: "Error", description: "Failed to update book.", variant: "destructive" });
    }
  };

  const handleBookDeleted = async (bookIsbn: string) => {
    const bookToDelete = allBooks.find(b => b.isbn === bookIsbn);
    if (!bookToDelete) {
        toast({ title: "Error", description: "Book not found.", variant: "destructive" });
        return;
    }

    // Check if any copies of the book are currently issued.
    const isIssued = issuedBooks.some(issue => issue.isbn === bookIsbn && issue.status !== 'Returned');
    if (isIssued) {
        toast({
            variant: 'destructive',
            title: 'Deletion Failed',
            description: 'This book cannot be deleted because one or more copies are currently issued.',
        });
        return;
    }

    try {
      await deleteDoc(doc(db, "books", bookIsbn));
      // setAllBooks(prev => prev.filter(book => book.isbn !== bookIsbn)); // Handled by onSnapshot
      toast({ title: "Book Deleted", description: `"${bookToDelete.title}" has been removed from the catalog.` });
    } catch (e) {
      console.error(e);
      toast({ title: "Error", description: "Failed to delete the book.", variant: "destructive" });
    }
  };
  
  const handleBookIssued = async (studentId: string, bookToIssue: Book, issuerName: string) => {
    const student = students.find(s => s.id.toLowerCase() === studentId.toLowerCase());
    if (!student) {
        toast({ variant: 'destructive', title: 'Error', description: 'Student not found.' });
        return; 
    }

    // Check for outstanding fines
    const hasOutstandingFines = fines.some(
      (f) => f.studentId === student.id && (f.status === 'Unpaid' || f.status === 'Pending Verification')
    );

    if (hasOutstandingFines) {
      toast({
        variant: 'destructive',
        title: 'Issue Blocked',
        description: 'This student has outstanding fines and cannot borrow new books until they are cleared.',
      });
      return;
    }

    const currentlyIssuedCount = issuedBooks.filter(
      (b) => b.studentId === student.id && b.status !== 'Returned'
    ).length;

    if (currentlyIssuedCount >= settings.maxBooks) {
      toast({
        variant: 'destructive',
        title: 'Issue Limit Reached',
        description: `This student already has ${currentlyIssuedCount} books issued. The maximum limit is ${settings.maxBooks}.`,
      });
      return;
    }
    
    const newIssue: IssuedBook = {
        transactionId: `TXN-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        bookTitle: bookToIssue.title,
        isbn: bookToIssue.isbn,
        studentId: student.id,
        studentName: student.name,
        issueDate: formatDate(new Date()),
        dueDate: formatDate(add(new Date(), { days: settings.loanPeriod })),
        status: 'Issued',
        issuedBy: issuerName,
    };

    try {
        const batch = writeBatch(db);
        const bookRef = doc(db, "books", bookToIssue.isbn);
        batch.update(bookRef, { available: bookToIssue.available > 0 ? bookToIssue.available - 1 : 0 });
        const issueRef = doc(db, "issuedBooks", newIssue.transactionId);
        batch.set(issueRef, newIssue);
        await batch.commit();

        sendNotification(student.id, 'Book Issued', `The book "${bookToIssue.title}" has been issued to you. Due date: ${newIssue.dueDate}.`, '/student/my-books');
        
        toast({
            title: 'Book Issued Successfully',
            description: `"${bookToIssue.title}" has been issued to student ${studentId}.`,
        });
    } catch (e) {
         console.error(e);
         toast({ title: "Error", description: "Failed to issue book.", variant: "destructive" });
    }
  };

  const returnBook = async (transactionId: string) => {
    const issue = issuedBooks.find(i => i.transactionId === transactionId);
    if (!issue) return;

    try {
        const batch = writeBatch(db);
        const issueRef = doc(db, "issuedBooks", transactionId);
        batch.update(issueRef, { status: 'Returned' });
        
        const pendingReservation = reservations
          .filter(r => r.bookIsbn === issue.isbn && r.status === 'Pending')
          .sort((a, b) => parseISO(a.requestDate.split('/').reverse().join('-')).getTime() - parseISO(b.requestDate.split('/').reverse().join('-')).getTime())[0];

        if (pendingReservation) {
            const pickupByDate = formatDate(add(new Date(), { days: 3 }));
            const resRef = doc(db, "reservations", pendingReservation.reservationId);
            batch.update(resRef, { 
                status: 'Available for pickup',
                notificationDate: formatDate(new Date()),
                pickupByDate: pickupByDate,
            });
            sendNotification(pendingReservation.studentId, 'Book Available!', `Your reserved book, "${issue.bookTitle}", is now available for pickup until ${pickupByDate}.`, '/student/reservations');
        } else {
            const bookRef = doc(db, "books", issue.isbn);
            const bookToUpdate = allBooks.find(b => b.isbn === issue.isbn);
            if(bookToUpdate) {
                batch.update(bookRef, { available: bookToUpdate.available + 1 });
            }
        }
        await batch.commit();

        sendNotification(issue.studentId, 'Book Returned', `Your book "${issue.bookTitle}" has been successfully returned.`, '/student/my-books');

        toast({
            title: 'Book Returned',
            description: `"${issue.bookTitle}" has been marked as returned.`,
        });

    } catch (e) {
        console.error(e);
        toast({ title: "Error", description: "Failed to return book.", variant: "destructive" });
    }
  };
  
  const handleMemberAdded = async (newMember: Student) => {
    try {
        await setDoc(doc(db, "students", newMember.id), newMember);
        // setStudents(prev => [...prev, newMember]); // Handled by onSnapshot
        toast({ title: "Success", description: `Member ${newMember.name} added.`});
    } catch (e) {
        console.error(e);
        toast({ title: "Error", description: "Failed to add member.", variant: "destructive" });
    }
  };
  
  const handleMemberDeleted = async (studentId: string) => {
    try {
        await deleteDoc(doc(db, "students", studentId));
        // setStudents(prev => prev.filter(student => student.id !== studentId)); // Handled by onSnapshot
        toast({ title: "Success", description: "Member deleted."});
    } catch (e) {
        console.error(e);
        toast({ title: "Error", description: "Failed to delete member.", variant: "destructive" });
    }
  };

  const handleRoleUpdated = async (studentId: string, newRole: 'student' | 'librarian' | 'admin') => {
    try {
        await updateDoc(doc(db, "students", studentId), { role: newRole });
        // UI updates handled by onSnapshot
        toast({ title: "Success", description: "Member role updated."});
    } catch (e) {
        console.error(e);
        toast({ title: "Error", description: "Failed to update role.", variant: "destructive" });
    }
  };

  const updateStudentProfile = async (studentId: string, updates: Partial<Student>) => {
    try {
        await updateDoc(doc(db, "students", studentId), updates);
        // UI updates handled by onSnapshot
        // Do not show toast here as it's shown in the profile page
    } catch (e) {
        console.error(e);
        toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
    }
    };


  const addReservation = async (studentId: string, bookIsbn: string) => {
    const book = allBooks.find(b => b.isbn === bookIsbn);
    const student = students.find(s => s.id === studentId);
    if (!book || !student) return;

    const newReservation: Reservation = {
      reservationId: `RES-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      bookIsbn,
      studentId,
      status: 'Pending',
      requestDate: formatDate(new Date()),
      notificationDate: null,
      pickupByDate: null,
    };
    try {
        await setDoc(doc(db, "reservations", newReservation.reservationId), newReservation);
        sendNotification(studentId, 'Reservation Confirmed', `You have reserved "${book?.title}". You'll be notified when it's available.`, '/student/reservations');
        await sendAdminNotification('New Reservation', `${student.name} (${student.id}) has reserved "${book.title}".`, '/reservations');
        toast({ title: "Success", description: "Book reserved."});
    } catch (e) {
        console.error(e);
        toast({ title: "Error", description: "Failed to reserve book.", variant: "destructive" });
    }
  };

  const cancelReservation = async (reservationId: string) => {
    const reservationToCancel = reservations.find(r => r.reservationId === reservationId);
    if (!reservationToCancel) return;

    try {
        const batch = writeBatch(db);
        const resRef = doc(db, "reservations", reservationId);
        batch.delete(resRef);
        
        if (reservationToCancel?.status === 'Available for pickup') {
            const nextInQueue = reservations
                .filter(r => r.bookIsbn === reservationToCancel!.bookIsbn && r.status === 'Pending' && r.reservationId !== reservationId)
                .sort((a, b) => parseISO(a.requestDate.split('/').reverse().join('-')).getTime() - parseISO(b.requestDate.split('/').reverse().join('-')).getTime())[0];
            
            const book = allBooks.find(b => b.isbn === reservationToCancel.bookIsbn);

            if (nextInQueue) {
                const pickupByDate = formatDate(add(new Date(), { days: 3 }));
                const nextResRef = doc(db, "reservations", nextInQueue.reservationId);
                batch.update(nextResRef, { 
                    status: 'Available for pickup',
                    notificationDate: formatDate(new Date()),
                    pickupByDate: pickupByDate,
                });
                sendNotification(nextInQueue.studentId, 'Book Available!', `Your reserved book, "${book?.title}", is now available for pickup until ${pickupByDate}.`, '/student/reservations');
            } else {
                 const bookRef = doc(db, "books", reservationToCancel.bookIsbn);
                 const bookToUpdate = allBooks.find(b => b.isbn === reservationToCancel.bookIsbn);
                 if(bookToUpdate) {
                     batch.update(bookRef, { available: bookToUpdate.available + 1 });
                 }
            }
        }
        await batch.commit();
        // UI updates handled by onSnapshot
        toast({ title: "Success", description: "Reservation cancelled."});
    } catch (e) {
        console.error(e);
        toast({ title: "Error", description: "Failed to cancel reservation.", variant: "destructive" });
    }
  };

  const markFinesAsPending = async (studentId: string, paymentMethod: 'UPI' | 'Cash') => {
     try {
        const student = students.find(s => s.id === studentId);
        const q = query(collection(db, "fines"), where("studentId", "==", studentId), where("status", "==", "Unpaid"));
        const querySnapshot = await getDocs(q);
        if(querySnapshot.empty) {
            toast({ title: "Info", description: "No unpaid fines to mark as pending."});
            return;
        }

        const batch = writeBatch(db);
        querySnapshot.forEach((document) => {
            batch.update(document.ref, { 
                status: 'Pending Verification',
                paymentMethod: paymentMethod 
            });
        });
        await batch.commit();
        sendNotification(studentId, 'Payment Submitted', `Your fine payment is submitted and is pending verification.`, '/student/fines');
        await sendAdminNotification('Fine Payment Submitted', `${student?.name} (${studentId}) submitted a fine payment for verification.`, '/fines');
     } catch (e) {
         console.error(e);
         toast({ title: "Error", description: "Failed to update fine status.", variant: "destructive" });
     }
  };
  
  const verifyFinePayment = async (fineId: string, verifierName: string) => {
    const fine = fines.find(f => f.fineId === fineId);
    if(!fine) return;
    try {
        await updateDoc(doc(db, "fines", fineId), { 
            status: 'Paid',
            paymentDate: formatDate(new Date()),
            verifiedBy: verifierName,
        });
        sendNotification(fine.studentId, 'Fine Payment Verified', `Your fine payment of ₹${fine.amount.toFixed(2)} for "${fine.bookTitle}" has been verified.`, '/student/fine-history');
        toast({ title: "Success", description: "Payment verified."});
    } catch (e) {
        console.error(e);
        toast({ title: "Error", description: "Failed to verify payment.", variant: "destructive" });
    }
  };
  
  const updateSettings = async (newSettings: Partial<LibrarySettings>) => {
    try {
        const settingsRef = doc(db, "settings", "library");
        await setDoc(settingsRef, newSettings, { merge: true });
        // UI updates handled by onSnapshot
        toast({ title: "Success", description: "Settings updated."});
    } catch(e) {
        console.error(e);
        toast({ title: "Error", description: "Failed to update settings.", variant: "destructive" });
    }
  };
  
  const markNotificationsAsRead = async (userId: string) => {
    const unreadNotifs = userNotifications.filter(n => n.studentId === userId && !n.isRead);
    if(unreadNotifs.length === 0) return;

    try {
        const batch = writeBatch(db);
        unreadNotifs.forEach(notif => {
            const notifRef = doc(db, "notifications", notif.id);
            batch.update(notifRef, { isRead: true });
        });
        await batch.commit();
    } catch(e) {
        console.error("Failed to mark notifications as read", e);
    }
  }


  const value = { allBooks, issuedBooks, students, reservations, fines, userNotifications, settings, loading, handleBookAdded, handleBulkBookAdd, handleBookUpdated, handleBookDeleted, handleBookIssued, returnBook, handleMemberAdded, handleMemberDeleted, handleRoleUpdated, updateStudentProfile, addReservation, cancelReservation, markFinesAsPending, verifyFinePayment, updateSettings, fetchData, markNotificationsAsRead };

  return (
    <LibraryContext.Provider value={value}>
      {children}
    </LibraryContext.Provider>
  );
};

export const useLibrary = () => {
  const context = useContext(LibraryContext);
  if (context === undefined) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return context;
};

    
