
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLibrary } from '@/context/library-provider';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Library, Eye, EyeOff } from 'lucide-react';

const departments = [
  'Computer Science',
  'Electrical Engineering',
  'Electronics Engineering',
  'Information Technology',
  'Mechanical Engineering',
  'Civil Engineering',
  'General',
];
const years = [1, 2, 3, 4];
const semesters = [1, 2, 3, 4, 5, 6, 7, 8];

export default function RegisterPage() {
  const router = useRouter();
  const { handleMemberAdded, students, settings } = useLibrary();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState<number | null>(null);
  const [semester, setSemester] = useState<number | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !collegeId || !password || !department) {
      toast({
        variant: 'destructive',
        title: 'Missing Fields',
        description: 'Please fill in all required fields.',
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Passwords do not match',
        description: 'Please ensure both password fields are identical.',
      });
      return;
    }

    if (students.some(s => s.id.toLowerCase() === collegeId.toLowerCase())) {
        toast({
            variant: 'destructive',
            title: 'Registration Failed',
            description: 'A student with this College ID already exists.',
        });
        return;
    }

    handleMemberAdded({
      id: collegeId.toUpperCase(),
      name,
      role: 'student',
      department,
      year: year || 0,
      semester: semester || 0,
      password, // Storing password (in a real app, this should be hashed)
    });

    toast({
      title: 'Registration Successful',
      description: 'You can now log in with your credentials.',
    });

    router.push('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 font-sans">
        <div className="absolute top-8 left-8 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary text-primary-foreground grid place-items-center shadow-sm text-2xl font-bold">
            <Library className="h-6 w-6" />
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
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create an Account</CardTitle>
          <CardDescription>Join the library to start borrowing books.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="college-id">College ID</Label>
                <Input id="college-id" placeholder="STU12345" value={collegeId} onChange={e => setCollegeId(e.target.value)} required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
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
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="year">Year</Label>
                    <Select value={year?.toString() ?? ''} onValueChange={(v) => setYear(v ? parseInt(v) : null)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Year" />
                        </SelectTrigger>
                        <SelectContent>
                            {years.map((y) => (
                            <SelectItem key={y} value={y.toString()}>
                            {`Year ${y}`}
                            </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="semester">Semester</Label>
                    <Select value={semester?.toString() ?? ''} onValueChange={(v) => setSemester(v ? parseInt(v) : null)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Semester" />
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
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                icon={showPassword ? <EyeOff /> : <Eye />}
                onIconClick={() => setShowPassword(!showPassword)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input
                id="confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                icon={showConfirmPassword ? <EyeOff /> : <Eye />}
                onIconClick={() => setShowConfirmPassword(!showConfirmPassword)}
              />
            </div>
            <Button type="submit" className="w-full">
                Register
            </Button>
             <div className="text-center text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                  Login
                </Link>
              </div>
        </form>
        </CardContent>
      </Card>
    </div>
  );
}
