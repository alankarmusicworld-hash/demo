
'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useLibrary } from "@/context/library-provider";
import { format, parseISO } from 'date-fns';
import { Card } from "./ui/card";

export default function RecentActivityTable() {
  const { issuedBooks, returnBook } = useLibrary();

  // Sort by issue date descending to get the most recent ones, then take the top 5
  const recentIssues = issuedBooks
    .sort((a, b) => {
        try {
            // Handle potential invalid date formats gracefully
            const dateA = parseISO(a.issueDate.split('/').reverse().join('-')).getTime();
            const dateB = parseISO(b.issueDate.split('/').reverse().join('-')).getTime();
            return dateB - dateA;
        } catch (e) {
            return 0; // Don't sort if dates are invalid
        }
    })
    .slice(0, 5);
    
  const handleReturn = (transactionId: string) => {
    returnBook(transactionId);
  };
  
  const formatDate = (dateString: string) => {
    try {
        // Assuming dd/MM/yyyy format from provider, converting for display
        return format(parseISO(dateString.split('/').reverse().join('-')), 'dd/MM/yyyy');
    } catch {
        return dateString;
    }
  }

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Book</TableHead>
            <TableHead className="hidden md:table-cell">Member</TableHead>
            <TableHead className="hidden sm:table-cell">Due Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {recentIssues.length > 0 ? (
            recentIssues.map((issue) => (
              <TableRow key={issue.transactionId}>
                <TableCell>
                    <div className="font-medium">{issue.bookTitle}</div>
                    <div className="text-xs text-muted-foreground hidden lg:block">{issue.isbn}</div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                    <div>{issue.studentName}</div>
                    <div className="text-xs text-muted-foreground">{issue.studentId}</div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">{formatDate(issue.dueDate)}</TableCell>
                <TableCell>
                    <Badge variant={issue.status === 'Overdue' ? 'destructive' : (issue.status === 'Returned' ? 'outline' : 'secondary')}>
                        {issue.status}
                    </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => handleReturn(issue.transactionId)} disabled={issue.status === 'Returned'}>
                    {issue.status !== 'Returned' ? 'Return' : 'Returned'}
                  </Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
             <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    No recent activity to display.
                </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
