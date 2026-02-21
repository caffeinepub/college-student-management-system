import { useMemo } from 'react';
import type { AttendanceRecord } from '../backend';
import { AttendanceStatus } from '../backend';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';

interface AttendanceReportProps {
  records: AttendanceRecord[];
}

export default function AttendanceReport({ records }: AttendanceReportProps) {
  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) => Number(b.date - a.date));
  }, [records]);

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) / 1_000_000).toLocaleDateString();
  };

  const getStatusBadge = (status: AttendanceStatus) => {
    if (status === AttendanceStatus.present) {
      return (
        <Badge className="bg-green-600 hover:bg-green-700">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Present
        </Badge>
      );
    } else if (status === AttendanceStatus.late) {
      return (
        <Badge className="bg-yellow-600 hover:bg-yellow-700">
          <Clock className="w-3 h-3 mr-1" />
          Late
        </Badge>
      );
    } else if (status === AttendanceStatus.absent) {
      return (
        <Badge className="bg-red-600 hover:bg-red-700">
          <XCircle className="w-3 h-3 mr-1" />
          Absent
        </Badge>
      );
    }
    return null;
  };

  if (sortedRecords.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No attendance records found for the selected period
      </div>
    );
  }

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Course</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedRecords.map((record, index) => (
            <TableRow key={index}>
              <TableCell>{formatDate(record.date)}</TableCell>
              <TableCell>{record.courseName}</TableCell>
              <TableCell>{getStatusBadge(record.status)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
