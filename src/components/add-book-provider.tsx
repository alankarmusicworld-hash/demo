
'use client';

import React, { createContext, useState, useContext, ReactNode } from 'react';

interface BookDialogContextType {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const BookDialogContext = createContext<BookDialogContextType | undefined>(undefined);

export const BookDialogProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <BookDialogContext.Provider value={{ isOpen, setIsOpen }}>
      {children}
    </BookDialogContext.Provider>
  );
};

export const useBookDialog = () => {
  const context = useContext(BookDialogContext);
  if (context === undefined) {
    throw new Error('useBookDialog must be used within a BookDialogProvider');
  }
  return context;
};
