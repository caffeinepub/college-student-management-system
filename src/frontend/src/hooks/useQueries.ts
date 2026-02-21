import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Student, AttendanceRecord, Gender, AttendanceStatus } from '../backend';
import { toast } from 'sonner';

export function useGetAllStudents() {
  const { actor, isFetching } = useActor();

  return useQuery<Student[]>({
    queryKey: ['students'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetStudent(id: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Student | null>({
    queryKey: ['student', id],
    queryFn: async () => {
      if (!actor || !id) return null;
      try {
        return await actor.getStudent(id);
      } catch (error) {
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!id,
  });
}

export function useCreateStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      fullName: string;
      dateOfBirth: bigint;
      gender: Gender;
      contactNumber: string;
      emailAddress: string;
      course: string;
      yearOfStudy: bigint;
      enrollmentDate: bigint;
      profilePhotoUrl: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.createStudent(
        data.id,
        data.fullName,
        data.dateOfBirth,
        data.gender,
        data.contactNumber,
        data.emailAddress,
        data.course,
        data.yearOfStudy,
        data.enrollmentDate,
        data.profilePhotoUrl
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student registered successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to register student');
    },
  });
}

export function useUpdateStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      fullName: string;
      dateOfBirth: bigint;
      gender: Gender;
      contactNumber: string;
      emailAddress: string;
      course: string;
      yearOfStudy: bigint;
      enrollmentDate: bigint;
      profilePhotoUrl: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateStudent(
        data.id,
        data.fullName,
        data.dateOfBirth,
        data.gender,
        data.contactNumber,
        data.emailAddress,
        data.course,
        data.yearOfStudy,
        data.enrollmentDate,
        data.profilePhotoUrl
      );
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['student', variables.id] });
      toast.success('Student updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update student');
    },
  });
}

export function useDeleteStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteStudent(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete student');
    },
  });
}

export function useRecordAttendance() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      studentId: string;
      date: bigint;
      status: AttendanceStatus;
      courseName: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.recordAttendance(data.studentId, data.date, data.status, data.courseName);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      toast.success('Attendance recorded successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to record attendance');
    },
  });
}

export function useGetAttendanceByStudentAndDateRange(
  studentId: string,
  startDate: bigint,
  endDate: bigint
) {
  const { actor, isFetching } = useActor();

  return useQuery<AttendanceRecord[]>({
    queryKey: ['attendance', studentId, startDate.toString(), endDate.toString()],
    queryFn: async () => {
      if (!actor || !studentId) return [];
      return actor.getAttendanceByStudentAndDateRange(studentId, startDate, endDate);
    },
    enabled: !!actor && !isFetching && !!studentId,
  });
}
