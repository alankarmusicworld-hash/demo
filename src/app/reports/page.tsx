
'use client';

import { AppLayout } from '@/components/app-layout';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useLibrary } from '@/context/library-provider';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Users, BookUp, CircleDollarSign, Download, Printer } from 'lucide-react';
import { useMemo } from 'react';
import { format, subDays, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-xs font-bold">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};


export default function ReportsPage() {
  const { allBooks, issuedBooks, students, fines } = useLibrary();

  const totalIssued = issuedBooks.filter(i => i.status !== 'Returned').length;
  const totalMembers = students.length;
  const totalFinesCollected = fines.filter(f => f.status === 'Paid').reduce((acc, fine) => acc + fine.amount, 0);

  const mostIssuedBooks = useMemo(() => {
    const bookCounts: { [key: string]: number } = {};
    issuedBooks.forEach(issue => {
      bookCounts[issue.bookTitle] = (bookCounts[issue.bookTitle] || 0) + 1;
    });
    return Object.entries(bookCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [issuedBooks]);

  const issuanceByDept = useMemo(() => {
    const deptCounts: { [key: string]: number } = {};
    issuedBooks.forEach(issue => {
      const book = allBooks.find(b => b.isbn === issue.isbn);
      if (book && book.department) {
        deptCounts[book.department] = (deptCounts[book.department] || 0) + 1;
      }
    });
    return Object.entries(deptCounts).map(([name, value]) => ({ name, value }));
  }, [issuedBooks, allBooks]);

  const issuanceOverTime = useMemo(() => {
    const dateCounts: { [key: string]: number } = {};
    for (let i = 29; i >= 0; i--) {
        const date = format(subDays(new Date(), i), 'dd/MM/yyyy');
        dateCounts[date] = 0;
    }
    issuedBooks.forEach(issue => {
      try {
        const issueDate = format(parseISO(issue.issueDate), 'dd/MM/yyyy');
        if (issueDate in dateCounts) {
            dateCounts[issueDate]++;
        }
      } catch (e) {
          // Ignore invalid dates
      }
    });
    return Object.entries(dateCounts).map(([date, count]) => ({ date, count }));
  }, [issuedBooks]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const headers = {
      keyStats: 'Metric,Value',
      mostIssued: 'Book Title,Times Issued',
      byDept: 'Department,Issues',
      overTime: 'Date,Books Issued',
    };

    const keyStatsCsv = `Active Issues,${totalIssued}\nTotal Members,${totalMembers}\nTotal Fines Collected,${totalFinesCollected.toFixed(2)}`;
    const mostIssuedCsv = mostIssuedBooks.map(item => `"${item.name}",${item.count}`).join('\n');
    const byDeptCsv = issuanceByDept.map(item => `${item.name},${item.value}`).join('\n');
    const overTimeCsv = issuanceOverTime.map(item => `${item.date},${item.count}`).join('\n');

    const csvContent = [
      'Key Statistics',
      headers.keyStats,
      keyStatsCsv,
      '\nMost Issued Books (All Time)',
      headers.mostIssued,
      mostIssuedCsv,
      '\nIssuance by Department',
      headers.byDept,
      byDeptCsv,
      '\nIssuance Over Last 30 Days',
      headers.overTime,
      overTimeCsv,
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
      URL.revokeObjectURL(link.href);
    }
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `library_report_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  return (
    <AppLayout>
      <div className="p-4 md:p-6 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <CardTitle>Library Reports & Analytics</CardTitle>
                    <CardDescription className="mt-1">
                    An overview of library activity and key metrics.
                    </CardDescription>
                </div>
                <div className="flex items-center gap-2 mt-4 sm:mt-0">
                    <Button variant="outline" onClick={handleDownload}>
                        <Download className="mr-2 h-4 w-4" />
                        Download Report
                    </Button>
                    <Button variant="outline" onClick={handlePrint}>
                        <Printer className="mr-2 h-4 w-4" />
                        Print Report
                    </Button>
                </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Key Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              <Card className="bg-muted/30">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Active Issues</CardTitle>
                  <BookUp className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalIssued}</div>
                  <p className="text-xs text-muted-foreground">Currently borrowed books</p>
                </CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                  <Users className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalMembers}</div>
                  <p className="text-xs text-muted-foreground">Students & Librarians</p>
                </CardContent>
              </Card>
              <Card className="bg-muted/30">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Fines Collected</CardTitle>
                  <CircleDollarSign className="h-5 w-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{totalFinesCollected.toFixed(2)}</div>
                  <p className="text-xs text-muted-foreground">From all paid fines</p>
                </CardContent>
              </Card>
            </div>
            
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
               <Card>
                <CardHeader>
                  <CardTitle>Most Issued Books (All Time)</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={mostIssuedBooks} layout="vertical" margin={{ left: 20, right: 20, bottom: 5, top: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis type="category" dataKey="name" width={120} interval={0} fontSize={12} />
                            <Tooltip cursor={{fill: 'hsl(var(--muted))'}}/>
                            <Bar dataKey="count" name="Times Issued" fill="hsl(var(--primary))" barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Issuance by Department</CardTitle>
                </CardHeader>
                 <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                       <PieChart>
                          <Pie
                            data={issuanceByDept}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={renderCustomizedLabel}
                            outerRadius={110}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {issuanceByDept.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend wrapperStyle={{fontSize: "14px"}}/>
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
            
             <Card>
                <CardHeader>
                  <CardTitle>Issuance Over Last 30 Days</CardTitle>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={issuanceOverTime}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" fontSize={12} tickFormatter={(tick) => tick.substring(0, 5)} />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="count" name="Books Issued" stroke="hsl(var(--primary))" strokeWidth={2} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
