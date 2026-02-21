import { useState, useMemo } from 'react';
import { useGetAllStudents, useRecordAttendance } from '../hooks/useQueries';
import { AttendanceStatus } from '../backend';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';

export default function AttendanceMarking() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [attendanceData, setAttendanceData] = useState<Record<string, AttendanceStatus>>({});

  const { data: students = [], isLoading } = useGetAllStudents();
  const { mutate: recordAttendance, isPending } = useRecordAttendance();

  const courses = useMemo(() => {
    const uniqueCourses = new Set(students.map((s) => s.course));
    return Array.from(uniqueCourses).sort();
  }, [students]);

  const filteredStudents = useMemo(() => {
    if (!selectedCourse) return [];
    return students.filter((s) => s.course === selectedCourse);
  }, [students, selectedCourse]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendanceData((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSubmit = () => {
    if (!selectedCourse || filteredStudents.length === 0) return;

    const dateTimestamp = BigInt(new Date(selectedDate).getTime() * 1_000_000);
    const promises = filteredStudents.map((student) => {
      const status = attendanceData[student.id] || AttendanceStatus.absent;
      return new Promise((resolve) => {
        recordAttendance(
          {
            studentId: student.id,
            date: dateTimestamp,
            status,
            courseName: selectedCourse,
          },
          {
            onSuccess: resolve,
            onError: resolve,
          }
        );
      });
    });

    Promise.all(promises).then(() => {
      setAttendanceData({});
    });
  };

  const maxDate = new Date().toISOString().split('T')[0];

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Mark Attendance</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={maxDate}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="course">Course</Label>
            <Select value={selectedCourse} onValueChange={setSelectedCourse}>
              <SelectTrigger id="course">
                <SelectValue placeholder="Select a course" />
              </SelectTrigger>
              <SelectContent>
                {courses.map((course) => (
                  <SelectItem key={course} value={course}>
                    {course}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {selectedCourse ? 'No students found for this course' : 'Please select a course'}
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {filteredStudents.map((student) => {
                const status = attendanceData[student.id];
                return (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={student.profilePhotoUrl || '/assets/generated/student-avatar.dim_200x200.png'}
                        alt={student.fullName}
                        className="w-10 h-10 rounded-full object-cover border border-border"
                      />
                      <div>
                        <p className="font-medium">{student.fullName}</p>
                        <p className="text-sm text-muted-foreground">{student.id}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={status === AttendanceStatus.present ? 'default' : 'outline'}
                        onClick={() => handleStatusChange(student.id, AttendanceStatus.present)}
                        className={status === AttendanceStatus.present ? 'bg-green-600 hover:bg-green-700' : ''}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-1" />
                        Present
                      </Button>
                      <Button
                        size="sm"
                        variant={status === AttendanceStatus.late ? 'default' : 'outline'}
                        onClick={() => handleStatusChange(student.id, AttendanceStatus.late)}
                        className={status === AttendanceStatus.late ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
                      >
                        <Clock className="w-4 h-4 mr-1" />
                        Late
                      </Button>
                      <Button
                        size="sm"
                        variant={status === AttendanceStatus.absent ? 'default' : 'outline'}
                        onClick={() => handleStatusChange(student.id, AttendanceStatus.absent)}
                        className={status === AttendanceStatus.absent ? 'bg-red-600 hover:bg-red-700' : ''}
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Absent
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <Button
              onClick={handleSubmit}
              disabled={isPending || filteredStudents.length === 0}
              className="w-full bg-terracotta hover:bg-terracotta/90"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Recording...
                </>
              ) : (
                'Save Attendance'
              )}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
