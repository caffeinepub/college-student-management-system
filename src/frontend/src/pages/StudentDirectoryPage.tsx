import StudentDirectory from '../components/StudentDirectory';

export default function StudentDirectoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Student Directory</h1>
        <p className="text-muted-foreground mt-2">Browse and manage student records</p>
      </div>
      <StudentDirectory />
    </div>
  );
}
