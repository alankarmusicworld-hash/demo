
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-provider';
import { useToast } from '@/hooks/use-toast';
import { Library } from 'lucide-react';
import { useLibrary } from '@/context/library-provider';

export default function LoginPage() {
  const [role, setRole] = useState('student');
  const router = useRouter();
  const { login } = useAuth();
  const { toast } = useToast();
  const { settings } = useLibrary();

  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('admin');

  const [librarianId, setLibrarianId] = useState('');
  const [librarianPassword, setLibrarianPassword] = useState('admin');
  
  const [studentId, setStudentId] = useState('');
  const [studentPassword, setStudentPassword] = useState('student');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    let success = false;
    let redirectPath = '/';
    let loginId = '';
    let loginPassword = '';
    let loginRoles: Array<'student' | 'librarian' | 'admin'> = [];

    try {
      switch (role) {
        case 'admin':
          loginId = adminId;
          loginPassword = adminPassword;
          loginRoles = ['admin'];
          redirectPath = '/';
          break;
        case 'librarian':
          loginId = librarianId;
          loginPassword = librarianPassword;
          loginRoles = ['librarian'];
          redirectPath = '/';
          break;
        case 'student':
          loginId = studentId;
          loginPassword = studentPassword;
          loginRoles = ['student'];
          redirectPath = '/student/dashboard';
          break;
      }
      
      success = await login(loginId, loginPassword, loginRoles);

      if (success) {
        toast({ title: 'Login Successful' });
        router.push(redirectPath);
      }
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: error.message,
        });
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 font-sans">
       <div className="absolute top-8 left-8 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary text-primary-foreground grid place-items-center shadow-sm text-2xl font-bold">
            <Library className="h-6 w-6"/>
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight font-headline">
              {settings.libraryName}
            </div>
            <div className="text-xs uppercase text-muted-foreground tracking-widest">
              Library Management
            </div>
          </div>
        </div>
      <Tabs defaultValue="student" className="w-[400px]" onValueChange={(value) => setRole(value as 'student' | 'admin' | 'librarian')}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="admin">Admin</TabsTrigger>
          <TabsTrigger value="librarian">Librarian</TabsTrigger>
          <TabsTrigger value="student">Student</TabsTrigger>
        </TabsList>
        
        <TabsContent value="admin">
          <Card>
            <CardHeader>
              <CardTitle>Admin Login</CardTitle>
              <CardDescription>Enter ID `STU1004` and password `admin`</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-id">College ID</Label>
                  <Input id="admin-id" type="text" placeholder="e.g. STU1004" value={adminId} onChange={e => setAdminId(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-password">Password</Label>
                  <Input id="admin-password" type="password" value={adminPassword} onChange={e => setAdminPassword(e.target.value)} required />
                </div>
                <Button type="submit" className="w-full">
                  Login
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="librarian">
          <Card>
            <CardHeader>
              <CardTitle>Librarian Login</CardTitle>
              <CardDescription>Enter ID `STU1003` and password `admin`</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleLogin} className="space-y-4">
                 <div className="space-y-2">
                  <Label htmlFor="librarian-id">College ID</Label>
                  <Input id="librarian-id" type="text" placeholder="e.g. STU1003" value={librarianId} onChange={e => setLibrarianId(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="librarian-password">Password</Label>
                  <Input id="librarian-password" type="password" value={librarianPassword} onChange={e => setLibrarianPassword(e.target.value)} required/>
                </div>
                <Button type="submit" className="w-full">
                  Login
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="student">
          <Card>
            <CardHeader>
              <CardTitle>Student Login</CardTitle>
              <CardDescription>Enter your student ID and password to continue.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleLogin} className="space-y-4">
                 <div className="space-y-2">
                  <Label htmlFor="student-id">Student ID</Label>
                  <Input id="student-id" type="text" placeholder="STU1001" value={studentId} onChange={e => setStudentId(e.target.value)} required/>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="student-password">Password</Label>
                  <Input id="student-password" type="password" value={studentPassword} onChange={e => setStudentPassword(e.target.value)} required />
                </div>
                <Button type="submit" className="w-full">
                  Login
                </Button>
                <div className="text-center text-sm text-muted-foreground">
                  Don't have an account?{' '}
                  <Link href="/register" className="font-semibold text-primary hover:underline">
                    Register
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
