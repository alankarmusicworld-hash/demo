
'use client';

import { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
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
import { useToast } from '@/hooks/use-toast';
import { useLibrary, type Book } from '@/context/library-provider';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { ScrollArea } from './ui/scroll-area';
import { CheckCircle, XCircle, UploadCloud, FileSpreadsheet } from 'lucide-react';

const REQUIRED_HEADERS = ['isbn', 'title', 'author', 'publication', 'category', 'copies', 'department'];

export function ImportBooksDialog({
  isOpen,
  setIsOpen,
  onImport,
}: {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onImport: (books: Book[]) => void;
}) {
  const { allBooks } = useLibrary();
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<'upload' | 'preview' | 'result'>('upload');

  const existingIsbns = useMemo(() => new Set(allBooks.map(b => b.isbn)), [allBooks]);

  const resetState = () => {
    setFile(null);
    setParsedData([]);
    setError(null);
    setStep('upload');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const allowedTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
        'application/vnd.ms-excel', // .xls
        'text/csv', // .csv
      ];
      if (!allowedTypes.includes(selectedFile.type)) {
        setError('Invalid file type. Please upload an Excel (.xlsx, .xls) or CSV (.csv) file.');
        return;
      }
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleParseFile = () => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet, {
          defval: "", // Use empty string for blank cells
          raw: false, // Format dates and numbers
        });

        if (json.length === 0) {
            setError('The uploaded file is empty or could not be parsed.');
            return;
        }

        const headers = Object.keys(json[0] as object);
        const missingHeaders = REQUIRED_HEADERS.filter(h => !headers.includes(h));
        if (missingHeaders.length > 0) {
            setError(`Missing required columns: ${missingHeaders.join(', ')}. Please use the template.`);
            return;
        }

        setParsedData(json);
        setStep('preview');
      } catch (err) {
        console.error(err);
        setError('An error occurred while parsing the file. Please ensure it is a valid Excel or CSV file.');
      }
    };
    reader.onerror = () => {
        setError('Failed to read the file.');
    };
    reader.readAsArrayBuffer(file);
  };

  const handleConfirmImport = () => {
    const booksToImport = parsedData.map(row => {
        const copies = parseInt(row.copies, 10) || 0;
        return {
            isbn: String(row.isbn),
            title: String(row.title),
            author: String(row.author),
            publication: String(row.publication),
            category: String(row.category),
            department: String(row.department),
            year: parseInt(row.year, 10) || 0,
            semester: parseInt(row.semester, 10) || 0,
            copies: copies,
            available: copies,
        }
    }).filter(book => book.isbn && book.title && book.author && book.publication && book.category && book.department && book.copies > 0);

    const newBooks = booksToImport.filter(book => !existingIsbns.has(book.isbn));

    if (newBooks.length === 0) {
        toast({
            variant: "destructive",
            title: "No New Books to Import",
            description: "All books in the file already exist in the library (based on ISBN)."
        });
        return;
    }

    onImport(newBooks);
    setIsOpen(false);
    resetState();
  };
  
  const downloadTemplate = () => {
    const templateData = [REQUIRED_HEADERS.concat(['year', 'semester'])];
    const ws = XLSX.utils.aoa_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Books');
    XLSX.writeFile(wb, 'book_import_template.xlsx');
  }

  const renderUploadStep = () => (
    <div className="space-y-4 py-4">
        <Alert>
            <FileSpreadsheet className="h-4 w-4" />
            <AlertTitle>Instructions</AlertTitle>
            <AlertDescription>
                Upload an Excel (.xlsx) or CSV (.csv) file with book data. The file must contain the following columns:
                <code className="block bg-muted p-2 rounded-md my-2 text-sm">isbn, title, author, publication, category, copies, department</code>
                <Button variant="link" size="sm" className="p-0 h-auto" onClick={downloadTemplate}>Download Template</Button>
            </AlertDescription>
        </Alert>
        <div className="flex flex-col items-center justify-center w-full">
            <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted/50 hover:bg-muted/80">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                    <p className="text-xs text-muted-foreground">XLSX or CSV</p>
                </div>
                <Input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} accept=".xlsx, .xls, .csv" />
            </label>
        </div>
        {file && <p className="text-sm text-center text-muted-foreground">Selected file: {file.name}</p>}
        {error && <p className="text-sm text-destructive text-center">{error}</p>}
    </div>
  );

  const renderPreviewStep = () => (
    <div className="space-y-4">
        <p>Found <span className="font-bold">{parsedData.length}</span> records. Please review the data below before importing.</p>
        <Alert variant={parsedData.some(row => existingIsbns.has(String(row.isbn))) ? "destructive" : "default"}>
            <AlertDescription>
                Rows marked in <span className="text-destructive font-semibold">red</span> have an ISBN that already exists in the catalog and will be skipped.
            </AlertDescription>
        </Alert>
        <ScrollArea className="h-64 w-full border rounded-md">
            <Table>
                <TableHeader className="sticky top-0 bg-background z-10">
                    <TableRow>
                        <TableHead>ISBN</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Copies</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {parsedData.map((row, index) => {
                        const isbnExists = existingIsbns.has(String(row.isbn));
                        return (
                        <TableRow key={index} className={isbnExists ? 'bg-destructive/10' : ''}>
                            <TableCell className="font-mono">{row.isbn}</TableCell>
                            <TableCell className="max-w-xs truncate">{row.title}</TableCell>
                            <TableCell>{row.author}</TableCell>
                            <TableCell className="text-center">{row.copies}</TableCell>
                        </TableRow>
                    )})}
                </TableBody>
            </Table>
        </ScrollArea>
    </div>
  )

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open) resetState();
        setIsOpen(open);
    }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import Books from File</DialogTitle>
           {step === 'upload' && <DialogDescription>Upload an Excel or CSV file to bulk-add books to the catalog.</DialogDescription>}
           {step === 'preview' && <DialogDescription>Review the parsed data before adding it to the library.</DialogDescription>}
        </DialogHeader>

        {step === 'upload' && renderUploadStep()}
        {step === 'preview' && renderPreviewStep()}
        
        <DialogFooter>
          {step === 'upload' && (
            <>
                <Button type="button" variant="secondary" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="button" onClick={handleParseFile} disabled={!file}>Preview Data</Button>
            </>
          )}
           {step === 'preview' && (
            <>
                <Button type="button" variant="secondary" onClick={resetState}>Back to Upload</Button>
                <Button type="button" onClick={handleConfirmImport}>Confirm & Import</Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

