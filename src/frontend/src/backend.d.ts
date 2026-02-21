import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface AttendanceRecord {
    status: AttendanceStatus;
    studentId: string;
    date: bigint;
    timestamp: bigint;
    courseName: string;
}
export interface UserProfile {
    name: string;
    role: string;
}
export interface Student {
    id: string;
    dateOfBirth: bigint;
    fullName: string;
    gender: Gender;
    contactNumber: string;
    emailAddress: string;
    profilePhotoUrl: string;
    enrollmentDate: bigint;
    course: string;
    yearOfStudy: bigint;
}
export enum AttendanceStatus {
    present = "present",
    late = "late",
    absent = "absent"
}
export enum Gender {
    other = "other",
    female = "female",
    male = "male"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createStudent(id: string, fullName: string, dateOfBirth: bigint, gender: Gender, contactNumber: string, emailAddress: string, course: string, yearOfStudy: bigint, enrollmentDate: bigint, profilePhotoUrl: string): Promise<void>;
    deleteStudent(id: string): Promise<void>;
    getAllStudents(): Promise<Array<Student>>;
    getAttendanceByStudentAndDateRange(studentId: string, startDate: bigint, endDate: bigint): Promise<Array<AttendanceRecord>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getStudent(id: string): Promise<Student>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    recordAttendance(studentId: string, date: bigint, status: AttendanceStatus, courseName: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateStudent(id: string, fullName: string, dateOfBirth: bigint, gender: Gender, contactNumber: string, emailAddress: string, course: string, yearOfStudy: bigint, enrollmentDate: bigint, profilePhotoUrl: string): Promise<void>;
}
