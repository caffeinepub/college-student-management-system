import Time "mo:core/Time";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Migration "migration";

(with migration = Migration.run)
actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type Gender = { #male; #female; #other };
  type AttendanceStatus = { #present; #absent; #late };

  type Student = {
    id : Text;
    fullName : Text;
    dateOfBirth : Int;
    gender : Gender;
    contactNumber : Text;
    emailAddress : Text;
    course : Text;
    yearOfStudy : Nat;
    enrollmentDate : Int;
    profilePhotoUrl : Text;
  };

  type AttendanceRecord = {
    studentId : Text;
    date : Int;
    status : AttendanceStatus;
    courseName : Text;
    timestamp : Int;
  };

  public type UserProfile = {
    name : Text;
    role : Text;
  };

  module Student {
    public func compareByFullName(a : Student, b : Student) : Order.Order {
      switch (Text.compare(a.fullName, b.fullName)) {
        case (#equal) { Text.compare(a.id, b.id) };
        case (order) { order };
      };
    };
  };

  module AttendanceRecord {
    public func compareByDate(a : AttendanceRecord, b : AttendanceRecord) : Order.Order {
      switch (Int.compare(a.date, b.date)) {
        case (#equal) { Text.compare(a.studentId, b.studentId) };
        case (order) { order };
      };
    };
  };

  let students = Map.empty<Text, Student>();
  let attendanceRecords = Map.empty<Nat, AttendanceRecord>();
  var nextAttendanceId = 0;
  let userProfiles = Map.empty<Principal, UserProfile>();

  include MixinStorage();

  // User profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Student CRUD operations - Admin only
  public shared ({ caller }) func createStudent(id : Text, fullName : Text, dateOfBirth : Int, gender : Gender, contactNumber : Text, emailAddress : Text, course : Text, yearOfStudy : Nat, enrollmentDate : Int, profilePhotoUrl : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create students");
    };
    if (students.containsKey(id)) {
      Runtime.trap("Student with this ID already exists");
    };
    let student : Student = {
      id;
      fullName;
      dateOfBirth;
      gender;
      contactNumber;
      emailAddress;
      course;
      yearOfStudy;
      enrollmentDate;
      profilePhotoUrl;
    };
    students.add(id, student);
  };

  public shared ({ caller }) func updateStudent(id : Text, fullName : Text, dateOfBirth : Int, gender : Gender, contactNumber : Text, emailAddress : Text, course : Text, yearOfStudy : Nat, enrollmentDate : Int, profilePhotoUrl : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update students");
    };
    if (not students.containsKey(id)) {
      Runtime.trap("Student with this ID does not exist");
    };
    let student : Student = {
      id;
      fullName;
      dateOfBirth;
      gender;
      contactNumber;
      emailAddress;
      course;
      yearOfStudy;
      enrollmentDate;
      profilePhotoUrl;
    };
    students.add(id, student);
  };

  public shared ({ caller }) func deleteStudent(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete students");
    };
    if (not students.containsKey(id)) {
      Runtime.trap("Student with this ID does not exist");
    };
    students.remove(id);
  };

  public query ({ caller }) func getStudent(id : Text) : async Student {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view student data");
    };
    switch (students.get(id)) {
      case (null) { Runtime.trap("Student not found") };
      case (?student) { student };
    };
  };

  public query ({ caller }) func getAllStudents() : async [Student] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view student data");
    };
    students.values().toArray().sort(Student.compareByFullName);
  };

  // Attendance operations - User level (teachers/staff)
  public shared ({ caller }) func recordAttendance(studentId : Text, date : Int, status : AttendanceStatus, courseName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can record attendance");
    };
    if (not students.containsKey(studentId)) {
      Runtime.trap("Student not found");
    };
    let attendance : AttendanceRecord = {
      studentId;
      date;
      status;
      courseName;
      timestamp = Time.now();
    };
    attendanceRecords.add(nextAttendanceId, attendance);
    nextAttendanceId += 1;
  };

  public query ({ caller }) func getAttendanceByStudentAndDateRange(studentId : Text, startDate : Int, endDate : Int) : async [AttendanceRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view attendance records");
    };
    attendanceRecords.values().toArray().filter(func(record) { record.studentId == studentId and record.date >= startDate and record.date <= endDate }).sort(AttendanceRecord.compareByDate);
  };
};
