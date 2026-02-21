import AttendanceMarking from '../components/AttendanceMarking';

export default function AttendanceMarkingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Mark Attendance</h1>
        <p className="text-muted-foreground mt-2">Record student attendance for today</p>
      </div>
      <AttendanceMarking />
    </div>
  );
}
