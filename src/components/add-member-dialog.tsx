'use client';

import { useState } from 'react';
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
import { useMemberDialog } from '@/context/member-dialog-provider';
import { useLibrary, type Student } from '@/context/library-provider';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface AddMemberDialogProps {
  onMemberAdded: (newMember: Student) => void;
}

const departments = [
  'Computer Science',
  'Electrical Engineering',
  'Electronics Engineering',
  'Information Technology',
  'Mechanical Engineering',
  'Civil Engineering',
  'Administration',
  'General',
];
const years = [1, 2, 3, 4];
const semesters = [1, 2, 3, 4, 5, 6, 7, 8];


export function AddMemberDialog({ onMemberAdded }: AddMemberDialogProps) {
  const { isOpen, setIsOpen } = useMemberDialog();
  const { students } = useLibrary();
  const { toast } = useToast();
  
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState<number | null>(null);
  const [semester, setSemester] = useState<number | null>(null);

  const resetForm = () => {
    setName('');
    setId('');
    setDepartment('');
    setYear(null);
    setSemester(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !id || !department) {
        toast({ title: 'Error', description: 'Please fill all required fields.', variant: 'destructive' });
        return;
    }
    
    const idExists = students.some(s => s.id.toLowerCase() === id.toLowerCase());
    if (idExists) {
        toast({ title: 'Error', description: 'A member with this College ID already exists.', variant: 'destructive' });
        return;
    }

    onMemberAdded({ 
        id: id.toUpperCase(), 
        name, 
        role: 'student',
        department,
        year: year || 0,
        semester: semester || 0,
        password: 'password'
    });
    
    toast({ title: 'Success', description: `Member "${name}" has been added.` });
    
    resetForm();
    setIsOpen(false);
  };
  
  const handleOpenChange = (open: boolean) => {
    if(!open) {
        resetForm();
    }
    setIsOpen(open);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Member</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="p-5 grid md:grid-cols-2 gap-4">
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" required />
              <Input id="id" value={id} onChange={(e) => setId(e.target.value)} placeholder="College ID" required />
               <Select value={department} onValueChange={setDepartment} required>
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
               <Select value={year?.toString() ?? ''} onValueChange={(v) => setYear(v ? parseInt(v) : null)}>
                    <SelectTrigger>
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
                    <SelectTrigger>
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
            <Button type="submit">Add Member</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
