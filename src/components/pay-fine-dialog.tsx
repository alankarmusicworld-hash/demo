
'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Image from 'next/image';
import { Landmark } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { useLibrary } from '@/context/library-provider';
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


export function PayFineDialog({
  isOpen,
  setIsOpen,
  totalAmount,
  onConfirmPayment,
}: {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  totalAmount: string;
  onConfirmPayment: (paymentMethod: 'UPI' | 'Cash') => void;
}) {
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [isConfirmAlertOpen, setIsConfirmAlertOpen] = useState(false);
  const { settings } = useLibrary();

  const upiId = settings.upiId || 'library@example';
  const qrCodeUrl = settings.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=upi://pay?pa=${upiId}&pn=${encodeURIComponent(settings.libraryName)}&am=${totalAmount}`;

  const handleConfirmClick = () => {
    if (paymentMethod === 'upi') {
        onConfirmPayment('UPI');
    } else if (paymentMethod === 'cash') {
        setIsConfirmAlertOpen(true);
    }
  }

  const handleCashConfirmation = () => {
    onConfirmPayment('Cash');
    setIsConfirmAlertOpen(false);
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-headline">Pay Outstanding Fines</DialogTitle>
            <DialogDescription>
              Your total outstanding fine is{' '}
              <span className="font-bold text-foreground">{settings.currencySymbol}{totalAmount}</span>.
              Choose a payment method below.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Tabs
              value={paymentMethod}
              onValueChange={setPaymentMethod}
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="upi">UPI / QR</TabsTrigger>
                <TabsTrigger value="cash">Cash</TabsTrigger>
              </TabsList>
              <TabsContent value="upi">
                <div className="mt-4 flex flex-col items-center justify-center space-y-4 rounded-lg border bg-muted/50 p-4 sm:p-6">
                  <p className="text-sm text-center text-muted-foreground">
                    Scan the QR code with any UPI app
                  </p>
                  <div className="rounded-lg bg-white p-2 shadow-md w-40 h-40 sm:w-44 sm:h-44">
                    <Image
                      src={qrCodeUrl}
                      alt="UPI QR Code"
                      width={180}
                      height={180}
                      className="w-full h-full"
                      data-ai-hint="qr code"
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">or pay to</p>
                    <p className="font-mono text-base font-semibold break-all">
                      {upiId}
                    </p>
                  </div>
                  <Alert className="text-left w-full">
                    <AlertTitle>Important!</AlertTitle>
                    <AlertDescription>
                      After payment, click the &quot;Confirm Payment&quot; button below. The librarian will verify your payment to clear your dues.
                    </AlertDescription>
                  </Alert>
                </div>
              </TabsContent>
              <TabsContent value="cash">
                <div className="mt-4 flex flex-col items-center justify-center space-y-4 rounded-lg border bg-muted/50 p-8 text-center">
                  <div className="text-5xl p-4 bg-primary/10 text-primary rounded-full">
                      <Landmark size={48} />
                  </div>
                  <h3 className="font-bold font-headline text-xl">Pay at Counter</h3>
                  <p className="text-sm text-muted-foreground">
                    Please pay the total amount of{' '}
                    <span className="font-bold text-foreground">{settings.currencySymbol}{totalAmount}</span>{' '}
                    in cash at the library counter. Then, click the button below to notify the librarian.
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </div>
          <DialogFooter className="sm:justify-between">
            <DialogClose asChild>
              <Button variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button onClick={handleConfirmClick}>
              {paymentMethod === 'upi' ? 'I have paid via UPI' : 'Confirm Payment at Counter'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={isConfirmAlertOpen} onOpenChange={setIsConfirmAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Cash Payment?</AlertDialogTitle>
            <AlertDialogDescription>
              This will notify the librarian that you are ready to pay in cash at the counter. Your dues will be marked as 'Pending Verification'.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleCashConfirmation}>
              Yes, Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
