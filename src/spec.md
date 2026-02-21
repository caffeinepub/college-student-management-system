# Specification

## Summary
**Goal:** Add full-stack functionality for student attendance and biodata management with backend persistence and frontend integration.

**Planned changes:**
- Implement backend data models for Student (with biodata fields) and AttendanceRecord (with status variants)
- Create backend CRUD functions for student records with role-based access control
- Implement backend attendance functions for recording, retrieving, and calculating statistics
- Add backend blob storage integration for profile photo uploads
- Connect frontend student registration form to backend createStudent function
- Connect frontend student directory to backend listAllStudents with search and filtering
- Connect frontend attendance marking interface to backend recordAttendance for batch recording
- Connect frontend attendance report to backend attendance queries and statistics calculation

**User-visible outcome:** Users can register students with complete biodata and profile photos, view a live student directory with search and filtering, mark attendance for multiple students by course, and view detailed attendance reports with real-time statistics—all persisted to the backend canister.
