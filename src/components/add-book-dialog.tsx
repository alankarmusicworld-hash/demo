
'use client';

import { useState, useEffect } from 'react';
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
import { Input } from './ui/input';
import { Label } from './ui/label';
import type { Book } from '@/context/library-provider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useBookDialog } from './add-book-provider';

interface AddBookDialogProps {
  onBookAdded: (newBook: Book) => void;
  onBookUpdated: (updatedBook: Book) => void;
  bookToEdit?: Book;
  setBookToEdit: (book: Book | undefined) => void;
}

const departments = [
  'Computer Science',
  'Electrical Engineering',
  'Electronics Engineering',
  'Information Technology',
  'General',
];
const years = [1, 2, 3, 4];
const semesters = [1, 2, 3, 4, 5, 6, 7, 8];

export function AddBookDialog({ onBookAdded, onBookUpdated, bookToEdit, setBookToEdit }: AddBookDialogProps) {
  const { isOpen, setIsOpen } = useBookDialog();
  
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [publication, setPublication] = useState('');
  const [isbn, setIsbn] = useState('');
  const [category, setCategory] = useState('');
  const [copies, setCopies] = useState(1);
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState<number | null>(null);
  const [semester, setSemester] = useState<number | null>(null);
  
  const isEditMode = !!bookToEdit;

  useEffect(() => {
    if (isOpen && isEditMode) {
      setTitle(bookToEdit.title);
      setAuthor(bookToEdit.author);
      setPublication(bookToEdit.publication);
      setIsbn(bookToEdit.isbn);
      setCategory(bookToEdit.category);
      setCopies(bookToEdit.copies);
      setDepartment(bookToEdit.department);
      setYear(bookToEdit.year || null);
      setSemester(bookToEdit.semester || null);
    } else if (!isOpen) {
      // Reset form when dialog is closed
      setTitle('');
      setAuthor('');
      setPublication('');
      setIsbn('');
      setCategory('');
      setDepartment('');
      setYear(null);
      setSemester(null);
      setCopies(1);
      setBookToEdit(undefined);
    }
  }, [bookToEdit, isEditMode, isOpen, setBookToEdit]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !author || !publication || !isbn || !category || copies < 0 || !department) {
        console.error("All fields except year and semester are required, and copies must be non-negative.");
        return;
    }
    
    let availableCopies;
    if (isEditMode) {
      const issuedCopies = bookToEdit.copies - bookToEdit.available;
      if (copies < issuedCopies) {
         console.error("Total copies cannot be less than the number of currently issued books.");
         return;
      }
      availableCopies = copies - issuedCopies;
    } else {
      availableCopies = copies;
    }

    const bookData = {
      title,
      author,
      publication,
      isbn,
      category,
      department,
      year: year || 0,
      semester: semester || 0,
      copies,
      available: availableCopies,
    };
    
    if (isEditMode) {
      onBookUpdated(bookData);
    } else {
      onBookAdded(bookData);
    }
  };
  
  const handleCopiesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCopies(value === '' ? 0 : parseInt(value, 10));
  };


  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit Book' : 'Add a New Book'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="p-5 grid md:grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto">
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" required />
            <Input id="author" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author" required />
            <Input id="publication" value={publication} onChange={(e) => setPublication(e.target.value)} placeholder="Publication" required />
            <Input id="isbn" value={isbn} onChange={(e) => setIsbn(e.target.value)} placeholder="ISBN" required disabled={isEditMode} />
            <Input id="category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" required />
            <Input id="copies" type="number" value={copies} onChange={handleCopiesChange} placeholder="Copies" min="0" required />
             <Select value={department} onValueChange={setDepartment} required>
                <SelectTrigger className="col-span-3">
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
            <Select value={year?.toString() ?? ''} onValueChange={(v) => setYear(v ? parseInt(v) : null)}>
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select Year (Optional)" />
                </SelectTrigger>
                <SelectContent>
                    {years.map((y) => (
                    <SelectItem key={y} value={y.toString()}>
                       {`Year ${y}`}
                    </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select value={semester?.toString() ?? ''} onValueChange={(v) => setSemester(v ? parseInt(v) : null)}>
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select Semester (Optional)" />
                </SelectTrigger>
                <SelectContent>
                    {semesters.map((s) => (
                    <SelectItem key={s} value={s.toString()}>
                       {`Semester ${s}`}
                    </SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
          <DialogFooter>
             <DialogClose asChild>
                <Button type="button" variant="secondary">Cancel</Button>
            </DialogClose>
            <Button type="submit">{isEditMode ? 'Save Changes' : 'Add Book'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
