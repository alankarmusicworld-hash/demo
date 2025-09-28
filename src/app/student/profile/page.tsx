
'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/auth-provider';
import { useLibrary } from '@/context/library-provider';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Eye, EyeOff } from 'lucide-react';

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


export default function StudentProfilePage() {
  const { user, refreshUser } = useAuth();
  const { updateStudentProfile } = useLibrary();
  const { toast } = useToast();
  
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState<number | null>(null);
  const [semester, setSemester] = useState<number | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setDepartment(user.department);
      setYear(user.year || null);
      setSemester(user.semester || null);
      setPassword(user.password || '');
      setPhotoUrl(user.photoUrl || '');
    }
  }, [user]);
  
  if (!user) {
    return <div>Loading profile...</div>;
  }

  const getInitials = (name: string = '') => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  }

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const updates: Partial<typeof user> = {
      name,
      department,
      year: year || 0,
      semester: semester || 0,
      photoUrl,
    };
    
    await updateStudentProfile(user.id, updates);
    await refreshUser(); // Refresh user data in auth context
    toast({
        title: 'Profile Updated',
        description: 'Your profile details have been saved.',
    });
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Passwords do not match',
        description: 'Please ensure both password fields are identical.',
      });
      return;
    }
    if (password.length < 6) {
        toast({
            variant: 'destructive',
            title: 'Password too short',
            description: 'Password must be at least 6 characters long.',
        });
        return;
    }
    await updateStudentProfile(user.id, { password });
    await refreshUser();
    setPassword('');
    setConfirmPassword('');
    toast({
        title: 'Password Updated',
        description: 'Your password has been changed successfully.',
    });
  };


  return (
    <div className="p-4 md:p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>My Profile</CardTitle>
          <CardDescription>
            View and update your personal information.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            {/* Profile Details Form */}
            <form onSubmit={handleProfileUpdate} className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1 flex flex-col items-center gap-4">
                    <Avatar className="w-32 h-32 text-4xl">
                        <AvatarImage src={photoUrl} alt={user.name} />
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                    <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                        Upload New Photo
                    </Button>
                    <Input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/png, image/jpeg, image/webp"
                        onChange={handlePhotoUpload}
                    />
                     <p className="text-xs text-center text-muted-foreground">For best results, upload a square image.</p>
                </div>
                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input id="name" value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="collegeId">College ID</Label>
                        <Input id="collegeId" value={user.id} disabled />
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
                     <div className="sm:col-span-2 flex justify-end">
                        <Button type="submit">Save Profile Changes</Button>
                    </div>
                </div>
            </form>

            <Separator />
            
            {/* Change Password Form */}
            <form onSubmit={handlePasswordChange} className="space-y-4">
                 <div>
                    <h3 className="text-lg font-medium">Change Password</h3>
                    <p className="text-sm text-muted-foreground">
                        Enter a new password below to update your login credentials.
                    </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-lg">
                    <div className="space-y-2">
                        <Label htmlFor="new-password">New Password</Label>
                        <Input 
                            id="new-password" 
                            type={showPassword ? 'text' : 'password'} 
                            value={password} 
                            onChange={e => setPassword(e.target.value)} 
                            required 
                            icon={showPassword ? <EyeOff /> : <Eye />}
                            onIconClick={() => setShowPassword(!showPassword)}
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirm New Password</Label>
                        <Input 
                            id="confirm-password" 
                            type={showConfirmPassword ? 'text' : 'password'} 
                            value={confirmPassword} 
                            onChange={e => setConfirmPassword(e.target.value)} 
                            required 
                            icon={showConfirmPassword ? <EyeOff /> : <Eye />}
                            onIconClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        />
                    </div>
                </div>
                <div className="flex justify-end max-w-lg">
                    <Button type="submit">Update Password</Button>
                </div>
            </form>

        </CardContent>
      </Card>
    </div>
  );
}
