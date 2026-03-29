import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import List "mo:core/List";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile (required by frontend)
  public type UserProfile = {
    name : Text;
    role : Text; // "admin" or "student"
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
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

  // Student Management
  type Student = {
    name : Text;
    joiningDate : Time.Time;
    batchName : Text;
    feesAmount : Nat;
    feeStatus : Text; // "paid", "pending", "overdue"
    principalId : Principal;
  };

  let students = Map.empty<Principal, Student>();

  public shared ({ caller }) func updateStudent(student : Student) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update students");
    };
    students.add(student.principalId, student);
  };

  public query ({ caller }) func getStudent(studentId : Principal) : async Student {
    if (
      not (AccessControl.isAdmin(accessControlState, caller)) and caller != studentId
    ) {
      Runtime.trap("Unauthorized: Only the student or admins can view this profile");
    };
    switch (students.get(studentId)) {
      case (null) { Runtime.trap("Student not found") };
      case (?student) { student };
    };
  };

  public query ({ caller }) func getAllStudents() : async [Student] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can access all students");
    };
    let studentArray = students.values().toArray();
    studentArray.sort(func(s1 : Student, s2 : Student) : Order.Order {
      Text.compare(s1.name, s2.name)
    });
  };

  // Batch Management
  type Batch = {
    name : Text;
    createdDate : Time.Time;
    students : [Principal];
  };

  let batches = Map.empty<Text, Batch>();

  public shared ({ caller }) func updateBatch(batch : Batch) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update batches");
    };
    batches.add(batch.name, batch);
  };

  public query ({ caller }) func getBatch(batchName : Text) : async ?Batch {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view batches");
    };
    batches.get(batchName);
  };

  public query ({ caller }) func getAllBatches() : async [Batch] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view batches");
    };
    batches.values().toArray();
  };

  // Attendance Management
  type AttendanceRecord = {
    studentId : Principal;
    date : Time.Time;
    status : Text; // "present" or "absent"
    notificationSent : Bool;
  };

  var attendanceRecords : [AttendanceRecord] = [];

  public shared ({ caller }) func recordAttendance(record : AttendanceRecord) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can record attendance");
    };
    attendanceRecords := attendanceRecords.concat([record]);
  };

  public query ({ caller }) func getAttendanceForStudent(studentId : Principal) : async [AttendanceRecord] {
    if (
      not (AccessControl.isAdmin(accessControlState, caller)) and caller != studentId
    ) {
      Runtime.trap("Unauthorized: Only the student or admins can view attendance");
    };
    attendanceRecords.filter(func(r : AttendanceRecord) : Bool {
      r.studentId == studentId
    });
  };

  public query ({ caller }) func getAllAttendance() : async [AttendanceRecord] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all attendance");
    };
    attendanceRecords;
  };

  // Fees Recall
  public query ({ caller }) func getPendingFeeStudents() : async [Student] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view pending fees");
    };
    students.values().toArray().filter(func(s : Student) : Bool {
      s.feeStatus == "pending" or s.feeStatus == "overdue"
    });
  };

  // Income/Expenses Ledger
  type LedgerEntry = {
    id : Nat;
    date : Time.Time;
    category : Text; // "income" or "expense"
    amount : Nat;
    description : Text;
  };

  var ledgerEntries : [LedgerEntry] = [];
  var nextLedgerId : Nat = 1;

  public shared ({ caller }) func addLedgerEntry(
    date : Time.Time,
    category : Text,
    amount : Nat,
    description : Text
  ) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add ledger entries");
    };
    let entry : LedgerEntry = {
      id = nextLedgerId;
      date = date;
      category = category;
      amount = amount;
      description = description;
    };
    ledgerEntries := ledgerEntries.concat([entry]);
    nextLedgerId += 1;
    entry.id;
  };

  public query ({ caller }) func getAllLedgerEntries() : async [LedgerEntry] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view ledger");
    };
    ledgerEntries;
  };

  // Online Quiz
  public type Question = {
    id : Nat;
    text : Text;
    options : [Text];
    correctAnswer : Text;
  };

  public type Quiz = {
    id : Nat;
    title : Text;
    questions : [Question];
  };

  public type QuizSubmission = {
    quizId : Nat;
    studentId : Principal;
    answers : [(Nat, Text)]; // (questionId, answer)
    score : Nat;
    submittedAt : Time.Time;
  };

  let quizzes = Map.empty<Nat, Quiz>();
  var quizSubmissions : [QuizSubmission] = [];
  var nextQuizId : Nat = 1;

  public shared ({ caller }) func createQuiz(title : Text, questions : [Question]) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create quizzes");
    };
    let quiz : Quiz = {
      id = nextQuizId;
      title = title;
      questions = questions;
    };
    quizzes.add(nextQuizId, quiz);
    nextQuizId += 1;
    quiz.id;
  };

  public query ({ caller }) func getQuiz(quizId : Nat) : async ?Quiz {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view quizzes");
    };
    quizzes.get(quizId);
  };

  public query ({ caller }) func getAllQuizzes() : async [Quiz] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view quizzes");
    };
    quizzes.values().toArray();
  };

  public shared ({ caller }) func submitQuiz(quizId : Nat, answers : [(Nat, Text)]) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit quizzes");
    };

    let quiz = switch (quizzes.get(quizId)) {
      case (null) { Runtime.trap("Quiz not found") };
      case (?q) { q };
    };

    // Calculate score
    var score : Nat = 0;
    for ((questionId, answer) in answers.vals()) {
      let question = quiz.questions.find(func(q : Question) : Bool {
        q.id == questionId
      });
      switch (question) {
        case (?q) {
          if (q.correctAnswer == answer) {
            score += 1;
          };
        };
        case (null) {};
      };
    };

    let submission : QuizSubmission = {
      quizId = quizId;
      studentId = caller;
      answers = answers;
      score = score;
      submittedAt = Time.now();
    };
    quizSubmissions := quizSubmissions.concat([submission]);
    score;
  };

  public query ({ caller }) func getMyQuizSubmissions() : async [QuizSubmission] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their submissions");
    };
    quizSubmissions.filter(func(s : QuizSubmission) : Bool {
      s.studentId == caller
    });
  };

  public query ({ caller }) func getAllQuizSubmissions() : async [QuizSubmission] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all submissions");
    };
    quizSubmissions;
  };

  // Contact/Chat Messages
  type ContactMessage = {
    id : Nat;
    name : Text;
    email : Text;
    message : Text;
    submittedAt : Time.Time;
  };

  var contactMessages : [ContactMessage] = [];
  var nextMessageId : Nat = 1;

  public shared func submitContactMessage(name : Text, email : Text, message : Text) : async Nat {
    // No authorization check - anyone including guests can submit
    let msg : ContactMessage = {
      id = nextMessageId;
      name = name;
      email = email;
      message = message;
      submittedAt = Time.now();
    };
    contactMessages := contactMessages.concat([msg]);
    nextMessageId += 1;
    msg.id;
  };

  public query ({ caller }) func getAllContactMessages() : async [ContactMessage] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view contact messages");
    };
    contactMessages;
  };

  // Academy Info/Settings
  type AcademyInfo = {
    address : Text;
    website : Text;
    phone : Text;
  };

  var academyInfo : ?AcademyInfo = null;

  public shared ({ caller }) func updateAcademyInfo(info : AcademyInfo) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update academy info");
    };
    academyInfo := ?info;
  };

  public query func getAcademyInfo() : async ?AcademyInfo {
    // No authorization check - anyone can view academy info
    academyInfo;
  };
};
