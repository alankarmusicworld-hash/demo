
'use client';

import { AppLayout } from '@/components/app-layout';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { useLibrary, type LibrarySettings } from '@/context/library-provider';
import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';

export default function SettingsPage() {
    const { settings, updateSettings, loading } = useLibrary();
    const { toast } = useToast();
    const [currentSettings, setCurrentSettings] = useState<LibrarySettings>(settings);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if(!loading) {
            setCurrentSettings(settings);
        }
    }, [loading, settings]);


    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setCurrentSettings(prev => ({
            ...prev,
            [id]: e.target.type === 'number' ? parseInt(value, 10) : value
        }));
    }

    const handleQrCodeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCurrentSettings(prev => ({
                    ...prev,
                    qrCodeUrl: reader.result as string
                }));
            };
            reader.readAsDataURL(file);
        }
    };


    const handleSaveChanges = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        await updateSettings(currentSettings);
        toast({
            title: 'Settings Saved',
            description: 'Your changes have been successfully saved.',
        });
    }
    
    if (loading) {
        return (
            <AppLayout>
                <div className="p-4 md:p-6 space-y-6">
                    <p>Loading settings...</p>
                </div>
            </AppLayout>
        )
    }

  return (
    <AppLayout>
      <div className="p-4 md:p-6 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Library Settings</CardTitle>
            <CardDescription>
              Manage library policies and application settings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveChanges} className="space-y-8">
              {/* Fine & Loan Policy Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium font-headline">Fine & Loan Policy</h3>
                <Separator />
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 pt-2">
                    <div className="space-y-2">
                        <Label htmlFor="fineRate">Fine Rate (per day)</Label>
                        <Input id="fineRate" type="number" value={currentSettings.fineRate} onChange={handleInputChange} prefix={currentSettings.currencySymbol} />
                        <p className="text-xs text-muted-foreground">The amount charged for each day a book is overdue.</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="loanPeriod">Loan Period (days)</Label>
                        <Input id="loanPeriod" type="number" value={currentSettings.loanPeriod} onChange={handleInputChange} />
                         <p className="text-xs text-muted-foreground">The number of days a student can borrow a book.</p>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="maxBooks">Max Books per Student</Label>
                        <Input id="maxBooks" type="number" value={currentSettings.maxBooks} onChange={handleInputChange} />
                         <p className="text-xs text-muted-foreground">The maximum number of books a student can issue at once.</p>
                    </div>
                </div>
              </div>
              
                {/* Application Settings Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium font-headline">Application Settings</h3>
                <Separator />
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 pt-2">
                    <div className="space-y-2">
                        <Label htmlFor="libraryName">Library Name</Label>
                        <Input id="libraryName" value={currentSettings.libraryName} onChange={handleInputChange} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="currencySymbol">Currency Symbol</Label>
                        <Input id="currencySymbol" value={currentSettings.currencySymbol} onChange={handleInputChange} />
                    </div>
                </div>
              </div>

               {/* Payment Settings Section */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium font-headline">Payment Settings</h3>
                <Separator />
                <div className="grid sm:grid-cols-2 gap-6 pt-2">
                    <div className="space-y-2">
                        <Label htmlFor="upiId">UPI ID</Label>
                        <Input id="upiId" value={currentSettings.upiId ?? ''} onChange={handleInputChange} placeholder="e.g. library@okicici"/>
                        <p className="text-xs text-muted-foreground">UPI ID for receiving fine payments.</p>
                    </div>
                    <div className="space-y-2">
                         <Label>UPI QR Code</Label>
                         <div className="flex items-center gap-4">
                             {currentSettings.qrCodeUrl && (
                                <Image src={currentSettings.qrCodeUrl} alt="QR Code Preview" width={80} height={80} className="rounded-md border p-1" />
                             )}
                             <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                                Upload QR Code
                             </Button>
                             <Input 
                                type="file" 
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/png, image/jpeg, image/webp"
                                onChange={handleQrCodeUpload}
                             />
                         </div>
                         <p className="text-xs text-muted-foreground">Upload a QR code image. If empty, one will be auto-generated.</p>
                    </div>
                </div>
              </div>


              <div className="flex justify-end">
                <Button type="submit">Save Changes</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
