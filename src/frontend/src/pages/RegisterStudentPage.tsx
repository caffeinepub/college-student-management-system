import StudentRegistrationForm from '../components/StudentRegistrationForm';

export default function RegisterStudentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Register New Student</h1>
        <p className="text-muted-foreground mt-2">Add a new student to the system</p>
      </div>
      <StudentRegistrationForm />
    </div>
  );
}
