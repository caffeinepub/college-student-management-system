import { useState, useMemo } from 'react';
import { useGetAllStudents, useGetAttendanceByStudentAndDateRange } from '../hooks/useQueries';
import AttendanceStatistics from '../components/AttendanceStatistics';
import AttendanceReport from '../components/AttendanceReport';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

export default function AttendanceReportPage() {
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);

  const { data: students = [], isLoading: studentsLoading } = useGetAllStudents();

  const startTimestamp = useMemo(() => BigInt(new Date(startDate).getTime() * 1_000_000), [startDate]);
  const endTimestamp = useMemo(() => BigInt(new Date(endDate).getTime() * 1_000_000), [endDate]);

  const { data: attendanceRecords = [], isLoading: recordsLoading } = useGetAttendanceByStudentAndDateRange(
    selectedStudentId,
    startTimestamp,
    endTimestamp
  );

  const selectedStudent = useMemo(() => {
    return students.find((s) => s.id === selectedStudentId);
  }, [students, selectedStudentId]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Attendance Reports</h1>
        <p className="text-muted-foreground mt-2">View student attendance history and statistics</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Student and Date Range</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="student">Student</Label>
              <Select value={selectedStudentId} onValueChange={setSelectedStudentId} disabled={studentsLoading}>
                <SelectTrigger id="student">
                  <SelectValue placeholder="Select a student" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.fullName} ({student.id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {recordsLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : selectedStudentId && selectedStudent ? (
        <>
          <div className="flex items-center gap-4 p-4 bg-card border border-border rounded-lg">
            <img
              src={selectedStudent.profilePhotoUrl || '/assets/generated/student-avatar.dim_200x200.png'}
              alt={selectedStudent.fullName}
              className="w-16 h-16 rounded-full object-cover border-2 border-border"
            />
            <div>
              <h3 className="text-xl font-semibold">{selectedStudent.fullName}</h3>
              <p className="text-sm text-muted-foreground">{selectedStudent.id}</p>
              <p className="text-sm text-muted-foreground">
                {selectedStudent.course} - Year {selectedStudent.yearOfStudy.toString()}
              </p>
            </div>
          </div>

          <AttendanceStatistics records={attendanceRecords} />
          <AttendanceReport records={attendanceRecords} />
        </>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          Please select a student to view their attendance report
        </div>
      )}
    </div>
  );
}
