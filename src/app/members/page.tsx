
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
import { Search, UserPlus, Trash2, MoreVertical } from 'lucide-react';
import { AddMemberDialog } from '@/components/add-member-dialog';
import { useMemberDialog } from '@/context/member-dialog-provider';
import type { Student } from '@/context/library-provider';
import { MemberDetailsDialog } from '@/components/member-details-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/auth-provider';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function MembersPage() {
  const { students, issuedBooks, handleMemberAdded, handleMemberDeleted, handleRoleUpdated } = useLibrary();
  const { setIsOpen } = useMemberDialog();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);

  const studentsToDisplay = user?.role === 'admin'
    ? students
    : students.filter(s => s.role === 'student');


  const filteredStudents = studentsToDisplay.filter((student) => {
    return (
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });
  
  const onMemberAdded = (newMember: Student) => {
    handleMemberAdded(newMember);
    setIsOpen(false);
  }

  const handleViewDetails = (student: Student) => {
    setSelectedStudent(student);
    setIsDetailsOpen(true);
  };
  
  const openDeleteDialog = (student: Student) => {
    setStudentToDelete(student);
    setIsDeleteAlertOpen(true);
  };

  const confirmDelete = () => {
    if (studentToDelete) {
      handleMemberDeleted(studentToDelete.id);
      toast({
        title: 'Member Deleted',
        description: `"${studentToDelete.name}" has been removed from the system.`,
      });
      setStudentToDelete(null);
    }
    setIsDeleteAlertOpen(false);
  };
  
  const onRoleChange = (studentId: string, newRole: 'student' | 'librarian' | 'admin') => {
    handleRoleUpdated(studentId, newRole);
    toast({
        title: 'Role Updated',
        description: `The role has been successfully updated.`,
    });
  }

  const getIssuedCount = (studentId: string) => {
    return issuedBooks.filter(book => book.studentId === studentId && book.status !== 'Returned').length;
  }

  const canChangeRole = (targetStudentRole: Student['role']) => {
    if (user?.role === 'admin') return true;
    if (user?.role === 'librarian' && targetStudentRole === 'student') return true;
    return false;
  }
  
  const getInitials = (name: string = '') => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  }

  return (
    <AppLayout>
      <div className="p-4 md:p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Library Members</CardTitle>
            <CardDescription>
              Browse, search, and manage all members of the library.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mb-4">
               <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <Input
                      placeholder="Search by name or ID..."
                      className="pl-10"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                 <Button onClick={() => setIsOpen(true)}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add New Member
                 </Button>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[50px]">Sr. No.</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead className="hidden lg:table-cell">Department</TableHead>
                        <TableHead className="hidden lg:table-cell">Year</TableHead>
                        <TableHead className="hidden lg:table-cell">Semester</TableHead>
                        <TableHead className="hidden sm:table-cell">Role</TableHead>
                        <TableHead className="hidden sm:table-cell">Books Issued</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredStudents.map((student, index) => (
                        <TableRow key={student.id}>
                             <TableCell>{index + 1}</TableCell>
                             <TableCell className="font-medium">
                                <div className="flex items-center gap-3">
                                <Avatar className="h-9 w-9">
                                    <AvatarImage src={student.photoUrl} alt={student.name} />
                                    <AvatarFallback>{getInitials(student.name)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <span>{student.name}</span>
                                    <div className="text-xs text-muted-foreground font-mono">{student.id}</div>
                                </div>
                                </div>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">{student.department}</TableCell>
                            <TableCell className="hidden lg:table-cell">{student.year > 0 ? student.year : 'N/A'}</TableCell>
                            <TableCell className="hidden lg:table-cell">{student.semester > 0 ? student.semester : 'N/A'}</TableCell>
                             <TableCell className="hidden sm:table-cell">
                                <Badge variant={student.role === 'librarian' || student.role === 'admin' ? 'default' : 'secondary'} className="capitalize">
                                  {student.role}
                                </Badge>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">{getIssuedCount(student.id)}</TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={() => handleViewDetails(student)}>
                                      View Details
                                    </DropdownMenuItem>
                                    
                                    {canChangeRole(student.role) && (
                                      <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuLabel>Change Role</DropdownMenuLabel>
                                        <DropdownMenuItem 
                                          disabled={student.role === 'student'}
                                          onClick={() => onRoleChange(student.id, 'student')}
                                        >
                                          Make Student
                                        </DropdownMenuItem>
                                        <DropdownMenuItem 
                                          disabled={student.role === 'librarian'}
                                          onClick={() => onRoleChange(student.id, 'librarian')}
                                        >
                                          Make Librarian
                                        </DropdownMenuItem>
                                         {user?.role === 'admin' && <DropdownMenuItem 
                                          disabled={student.role === 'admin'}
                                          onClick={() => onRoleChange(student.id, 'admin')}
                                        >
                                          Make Admin
                                        </DropdownMenuItem>}
                                      </>
                                    )}

                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem 
                                      className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                                      onClick={() => openDeleteDialog(student)}
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Delete Member
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          </CardContent>
        </Card>
        <AddMemberDialog onMemberAdded={onMemberAdded} />
        
        {selectedStudent && (
            <MemberDetailsDialog 
                isOpen={isDetailsOpen}
                setIsOpen={setIsDetailsOpen}
                student={selectedStudent}
            />
        )}

        <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the member
                and their associated data from the system.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setStudentToDelete(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
                Yes, delete member
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AppLayout>
  );
}
