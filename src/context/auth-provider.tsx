

'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useLibrary, type Student, type UserNotification } from './library-provider';
import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';


type Role = 'student' | 'librarian' | 'admin';

interface AuthContextType {
  user: Student | null;
  loading: boolean;
  login: (id: string, pass: string, allowedRoles: Role[]) => Promise<boolean>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const sendNotification = async (studentId: string, title: string, body: string, link?: string) => {
  try {
    // 1. Send push notification via API route
    await fetch('/api/ai/notifications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, title, body }),
    });

    // 2. Store notification in Firestore for the notification center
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


export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const { loading: libraryLoading, students, issuedBooks } = useLibrary();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Prevent flicker on auth pages if user is already determined
    if (libraryLoading) {
      setLoading(true);
      return;
    }
    // Check for a logged-in user in sessionStorage on initial load
    const checkUser = async () => {
      setLoading(true);
      try {
        const storedUser = sessionStorage.getItem('currentUser');
        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          // Verify user still exists in DB before setting
          const userDoc = await getDoc(doc(db, 'students', parsedUser.id));
          if(userDoc.exists()) {
            setUser(userDoc.data() as Student);
          } else {
             sessionStorage.removeItem('currentUser');
          }
        }
      } catch (e) {
        console.error("Failed to parse user from session storage", e);
        sessionStorage.removeItem('currentUser');
      } finally {
        setLoading(false);
      }
    }
    checkUser();
  }, [libraryLoading]);
  
  const refreshUser = async () => {
    if (!user) return;
    try {
      const userDoc = await getDoc(doc(db, 'students', user.id));
      if (userDoc.exists()) {
        const updatedUser = userDoc.data() as Student;
        setUser(updatedUser);
        sessionStorage.setItem('currentUser', JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error("Failed to refresh user data:", error);
    }
  };

  const sendLoginNotification = async (student: Student) => {
    const overdueBooks = issuedBooks.filter(
        b => b.studentId === student.id && b.status === 'Overdue'
    );
    if (overdueBooks.length > 0) {
        await sendNotification(
            student.id,
            'Overdue Book Reminder',
            `You have ${overdueBooks.length} overdue book(s). Please return them soon to avoid further fines.`,
            '/student/my-books'
        );
    }
  };


  const login = async (id: string, pass: string, allowedRoles: Role[]): Promise<boolean> => {
    // Data is already being fetched by the LibraryProvider, so we can use the context's students state.
    // This avoids re-fetching and potential race conditions.
    const foundUser = students.find(s => s.id.toUpperCase() === id.toUpperCase());

    if (!foundUser) {
      throw new Error("No user found with this ID.");
    }
    
    // In a real app, you'd check a hashed password. Here we just check if it exists.
    if (foundUser.password && foundUser.password !== pass) {
        throw new Error("Incorrect password.");
    }
    
    if (!allowedRoles.includes(foundUser.role as Role)) {
      throw new Error("You do not have permission to access this panel.");
    }

    setUser(foundUser);
    try {
      sessionStorage.setItem('currentUser', JSON.stringify(foundUser));
      if(foundUser.role === 'student'){
        sendLoginNotification(foundUser);
      }
    } catch(e) {
      console.error("Could not save user to session storage", e)
    }
    return true;
  };

  const logout = () => {
    setUser(null);
    try {
      sessionStorage.removeItem('currentUser');
    } catch(e) {
      console.error("Could not remove user from session storage", e)
    }
    router.push('/login');
  };

  const value = { user, loading, login, logout, refreshUser };

  const isAuthPage = pathname === '/login' || pathname === '/register';
  const isLoading = loading || libraryLoading;

  if (isLoading && !user && !isAuthPage) {
    return (
        <div className="flex h-screen items-center justify-center">
            Loading...
        </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
