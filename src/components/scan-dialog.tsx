
'use client';

import { useState, useRef, useEffect, useCallback }from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { useLibrary } from '@/context/library-provider';
import type { Book, IssuedBook } from '@/context/library-provider';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Camera, CameraOff, Loader2 } from 'lucide-react';
import { BrowserBarcodeReader, IScannerControls } from '@zxing/library';
import { IssueBookDialog } from '@/components/issue-book-dialog';
import { useAuth } from '@/context/auth-provider';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

interface ScanDialogProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

export function ScanDialog({ isOpen, setIsOpen }: ScanDialogProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const [scannedIsbn, setScannedIsbn] = useState<string | null>(null);
  const [scannedBook, setScannedBook] = useState<Book | null>(null);
  const [scannedBookIssueInfo, setScannedBookIssueInfo] = useState<IssuedBook | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isIssueBookOpen, setIsIssueBookOpen] = useState(false);
  
  const { allBooks, issuedBooks, returnBook, handleBookIssued } = useLibrary();
  const { user } = useAuth();
  const { toast } = useToast();

  const stopScanning = useCallback(() => {
    if (controlsRef.current) {
        controlsRef.current.stop();
        controlsRef.current = null;
    }
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsScanning(false);
  }, []);
  
  const resetState = useCallback(() => {
    setScannedIsbn(null);
    setScannedBook(null);
    setScannedBookIssueInfo(null);
    setError(null);
    setLoading(false);
  }, []);


  const startScanning = useCallback(async () => {
    if (isScanning || !videoRef.current) return;
    
    resetState();
    setIsScanning(true);
    setError(null);

    const codeReader = new BrowserBarcodeReader();
    try {
      controlsRef.current = await codeReader.decodeFromVideoDevice(undefined, videoRef.current, (result, err, controls) => {
        if (result) {
            stopScanning();
            setLoading(true);
            const scannedText = result.getText();
            setScannedIsbn(scannedText);
            
            setTimeout(() => { 
                const book = allBooks.find(b => b.isbn === scannedText);
                if (book) {
                    setScannedBook(book);
                    const issueInfo = issuedBooks.find(ib => ib.isbn === scannedText && ib.status !== 'Returned');
                    setScannedBookIssueInfo(issueInfo || null);
                    setError(null);
                } else {
                    setScannedBook(null);
                    setScannedBookIssueInfo(null);
                    setError(`Book with ISBN "${scannedText}" not found in the library catalog.`);
                }
                setLoading(false);
            }, 500);
        }
        if (err && !scannedIsbn) {
           // We don't want to show errors for every frame that doesn't contain a barcode.
           // This will only log if there is a persistent issue.
           if (err.name !== 'NotFoundException') {
              console.error(err);
           }
        }
      });
    } catch (err) {
      console.error('Camera access error:', err);
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          setError('Camera permission was denied. Please enable it in your browser settings.');
        } else {
          setError('Could not access the camera. Ensure it is connected and not in use by another application.');
        }
      }
      setIsScanning(false);
    }
  }, [isScanning, resetState, allBooks, issuedBooks, scannedIsbn, stopScanning]);
  
  
  useEffect(() => {
    if (isOpen) {
        const timer = setTimeout(() => {
            startScanning();
        }, 300);
        return () => clearTimeout(timer);
    } else {
        stopScanning();
    }
  }, [isOpen, startScanning, stopScanning]);

  
  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, [stopScanning]);
  
  const handleReturnClick = async () => {
    if (scannedBookIssueInfo?.transactionId) {
      setLoading(true);
      await returnBook(scannedBookIssueInfo.transactionId);
      setScannedBookIssueInfo(null);
      if(scannedBook){
        const updatedBook = allBooks.find(b => b.isbn === scannedBook.isbn);
        if(updatedBook) setScannedBook(updatedBook);
      }
      setLoading(false);
    }
  };

  const onBookIssued = (studentId: string, book: Book) => {
    if (!user) return;
    handleBookIssued(studentId, book, user.name);
    setIsIssueBookOpen(false);
    const issueInfo = issuedBooks.find(ib => ib.isbn === book.isbn && ib.status !== 'Returned');
    setScannedBookIssueInfo(issueInfo || null);
    if(scannedBook){
        const updatedBook = allBooks.find(b => b.isbn === scannedBook.isbn);
        if(updatedBook) setScannedBook(updatedBook);
    }
  }


  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open) {
            stopScanning();
        }
        setIsOpen(open);
    }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
            <DialogTitle>Scan Book ISBN</DialogTitle>
            <DialogDescription>
              Point your camera at a book's barcode to quickly issue or return it.
            </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
             <div className="relative aspect-video bg-muted rounded-md overflow-hidden grid place-items-center">
                <video ref={videoRef} className={cn("w-full h-full object-cover", !isOpen && "hidden")} />
                {!isScanning && !scannedBook && !loading && !error && <Camera className="h-16 w-16 text-muted-foreground" />}
             </div>

             {error && (
                <Alert variant="destructive">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
             )}
            
            {loading && (
                <div className="flex items-center justify-center text-muted-foreground py-4">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Processing...</span>
                </div>
            )}

            {scannedBook && (
                <Card className="bg-background">
                    <CardHeader>
                        <CardTitle>{scannedBook.title}</CardTitle>
                        <CardDescription>{scannedBook.author}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm space-y-1">
                            <p><strong>ISBN:</strong> {scannedBook.isbn}</p>
                            <p><strong>Available Copies:</strong> {scannedBook.available} / {scannedBook.copies}</p>
                            <p>
                                <strong>Status:</strong> 
                                {scannedBookIssueInfo 
                                    ? ` Issued to ${scannedBookIssueInfo.studentName} (${scannedBookIssueInfo.studentId})`
                                    : ' Available in Library'
                                }
                            </p>
                        </div>
                    </CardContent>
                    <CardFooter className="gap-2">
                        {scannedBookIssueInfo ? (
                           <Button onClick={handleReturnClick} disabled={loading}>
                             Mark Returned
                           </Button>
                        ) : (
                           <Button onClick={() => setIsIssueBookOpen(true)} disabled={scannedBook.available === 0 || loading}>
                             Issue Book
                           </Button>
                        )}
                        <Button variant="outline" onClick={startScanning}>Scan Another</Button>
                    </CardFooter>
                </Card>
            )}
             {error && !scannedBook && (
                <Button variant="outline" onClick={startScanning} className="w-full">Scan Again</Button>
             )}
        </div>
         {scannedBook && (
          <IssueBookDialog
            isOpen={isIssueBookOpen}
            setIsOpen={setIsIssueBookOpen}
            book={scannedBook}
            onBookIssued={onBookIssued}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
