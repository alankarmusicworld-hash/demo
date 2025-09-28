
'use client';

import React, { createContext, useState, useContext, ReactNode } from 'react';

interface MemberDialogContextType {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const MemberDialogContext = createContext<MemberDialogContextType | undefined>(undefined);

export const MemberDialogProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <MemberDialogContext.Provider value={{ isOpen, setIsOpen }}>
      {children}
    </MemberDialogContext.Provider>
  );
};

export const useMemberDialog = () => {
  const context = useContext(MemberDialogContext);
  if (context === undefined) {
    throw new Error('useMemberDialog must be used within a MemberDialogProvider');
  }
  return context;
};
