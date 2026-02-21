import { useState } from 'react';
import { useUpdateStudent, useDeleteStudent } from '../hooks/useQueries';
import type { Student } from '../backend';
import { Gender } from '../backend';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Pencil, Trash2, Save, X, Upload } from 'lucide-react';
import { ExternalBlob } from '@/lib/blob-storage';
import { Progress } from '@/components/ui/progress';

interface StudentDetailModalProps {
  student: Student;
  onClose: () => void;
}

export default function StudentDetailModal({ student, onClose }: StudentDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [newPhotoBlob, setNewPhotoBlob] = useState<ExternalBlob | null>(null);
  const [newPhotoPreview, setNewPhotoPreview] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  
  // Convert Gender enum to string
  const getGenderString = (gender: Gender): 'male' | 'female' | 'other' => {
    if (gender === Gender.male) return 'male';
    if (gender === Gender.female) return 'female';
    return 'other';
  };
  
  const [editData, setEditData] = useState({
    fullName: student.fullName,
    dateOfBirth: new Date(Number(student.dateOfBirth) / 1_000_000).toISOString().split('T')[0],
    gender: getGenderString(student.gender),
    contactNumber: student.contactNumber,
    emailAddress: student.emailAddress,
    course: student.course,
    yearOfStudy: student.yearOfStudy.toString(),
    enrollmentDate: new Date(Number(student.enrollmentDate) / 1_000_000).toISOString().split('T')[0],
  });

  const { mutate: updateStudent, isPending: isUpdating } = useUpdateStudent();
  const { mutate: deleteStudent, isPending: isDeleting } = useDeleteStudent();

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Read file as bytes
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);

      // Create ExternalBlob with progress tracking
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (event) => {
        setNewPhotoPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);

      setNewPhotoBlob(blob);
    } catch (error) {
      console.error('Error uploading photo:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdate = () => {
    const dobTimestamp = BigInt(new Date(editData.dateOfBirth).getTime() * 1_000_000);
    const enrollmentTimestamp = BigInt(new Date(editData.enrollmentDate).getTime() * 1_000_000);

    // Use new photo if uploaded, otherwise keep existing
    let profilePhotoUrl = student.profilePhotoUrl;
    if (newPhotoBlob) {
      profilePhotoUrl = newPhotoBlob.getDirectURL();
    }

    updateStudent(
      {
        id: student.id,
        fullName: editData.fullName,
        dateOfBirth: dobTimestamp,
        gender: Gender[editData.gender],
        contactNumber: editData.contactNumber,
        emailAddress: editData.emailAddress,
        course: editData.course,
        yearOfStudy: BigInt(editData.yearOfStudy),
        enrollmentDate: enrollmentTimestamp,
        profilePhotoUrl,
      },
      {
        onSuccess: () => {
          setIsEditing(false);
          setNewPhotoBlob(null);
          setNewPhotoPreview('');
          setUploadProgress(0);
          onClose();
        },
      }
    );
  };

  const handleDelete = () => {
    deleteStudent(student.id, {
      onSuccess: () => {
        setShowDeleteDialog(false);
        onClose();
      },
    });
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) / 1_000_000).toLocaleDateString();
  };

  const currentPhotoUrl = newPhotoPreview || student.profilePhotoUrl || '/assets/generated/student-avatar.dim_200x200.png';

  return (
    <>
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Student Details</DialogTitle>
            <DialogDescription>View and manage student information</DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div className="flex items-start gap-6">
              <div className="relative">
                <img
                  src={currentPhotoUrl}
                  alt={student.fullName}
                  className="w-32 h-32 rounded-lg object-cover border-2 border-border"
                />
                {isEditing && (
                  <div className="mt-2">
                    <Label htmlFor="newPhoto" className="cursor-pointer">
                      <div className="flex items-center gap-2 text-sm text-primary hover:underline">
                        <Upload className="w-4 h-4" />
                        Change Photo
                      </div>
                    </Label>
                    <Input
                      id="newPhoto"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                      disabled={isUploading}
                    />
                    {isUploading && uploadProgress > 0 && (
                      <div className="mt-2 space-y-1">
                        <Progress value={uploadProgress} className="h-2" />
                        <p className="text-xs text-muted-foreground">Uploading: {uploadProgress}%</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-foreground">{student.fullName}</h3>
                <p className="text-muted-foreground">{student.id}</p>
              </div>
            </div>

            {isEditing ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input
                    value={editData.fullName}
                    onChange={(e) => setEditData({ ...editData, fullName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date of Birth</Label>
                  <Input
                    type="date"
                    value={editData.dateOfBirth}
                    onChange={(e) => setEditData({ ...editData, dateOfBirth: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={editData.gender} onValueChange={(value) => setEditData({ ...editData, gender: value as any })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Contact Number</Label>
                  <Input
                    value={editData.contactNumber}
                    onChange={(e) => setEditData({ ...editData, contactNumber: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input
                    type="email"
                    value={editData.emailAddress}
                    onChange={(e) => setEditData({ ...editData, emailAddress: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Course</Label>
                  <Input
                    value={editData.course}
                    onChange={(e) => setEditData({ ...editData, course: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Year of Study</Label>
                  <Select value={editData.yearOfStudy} onValueChange={(value) => setEditData({ ...editData, yearOfStudy: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1st Year</SelectItem>
                      <SelectItem value="2">2nd Year</SelectItem>
                      <SelectItem value="3">3rd Year</SelectItem>
                      <SelectItem value="4">4th Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Enrollment Date</Label>
                  <Input
                    type="date"
                    value={editData.enrollmentDate}
                    onChange={(e) => setEditData({ ...editData, enrollmentDate: e.target.value })}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Date of Birth</p>
                  <p className="font-medium">{formatDate(student.dateOfBirth)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Gender</p>
                  <p className="font-medium capitalize">{getGenderString(student.gender)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Contact Number</p>
                  <p className="font-medium">{student.contactNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email Address</p>
                  <p className="font-medium">{student.emailAddress}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Course</p>
                  <p className="font-medium">{student.course}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Year of Study</p>
                  <p className="font-medium">Year {student.yearOfStudy.toString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Enrollment Date</p>
                  <p className="font-medium">{formatDate(student.enrollmentDate)}</p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="flex gap-2">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={() => {
                  setIsEditing(false);
                  setNewPhotoBlob(null);
                  setNewPhotoPreview('');
                  setUploadProgress(0);
                }} disabled={isUpdating || isUploading}>
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <Button onClick={handleUpdate} disabled={isUpdating || isUploading} className="bg-terracotta hover:bg-terracotta/90">
                  <Save className="w-4 h-4 mr-2" />
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button variant="destructive" onClick={() => setShowDeleteDialog(true)}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete {student.fullName}'s record. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
