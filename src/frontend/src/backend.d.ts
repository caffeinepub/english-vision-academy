import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface LedgerEntry {
    id: bigint;
    date: Time;
    description: string;
    category: string;
    amount: bigint;
}
export interface AcademyInfo {
    website: string;
    address: string;
    phone: string;
}
export interface ContactMessage {
    id: bigint;
    name: string;
    submittedAt: Time;
    email: string;
    message: string;
}
export type Time = bigint;
export interface Quiz {
    id: bigint;
    title: string;
    questions: Array<Question>;
}
export interface Batch {
    students: Array<Principal>;
    name: string;
    createdDate: Time;
}
export interface Question {
    id: bigint;
    text: string;
    correctAnswer: string;
    options: Array<string>;
}
export interface AttendanceRecord {
    status: string;
    studentId: Principal;
    notificationSent: boolean;
    date: Time;
}
export interface QuizSubmission {
    studentId: Principal;
    answers: Array<[bigint, string]>;
    submittedAt: Time;
    score: bigint;
    quizId: bigint;
}
export interface UserProfile {
    name: string;
    role: string;
}
export interface Student {
    feesAmount: bigint;
    feeStatus: string;
    name: string;
    joiningDate: Time;
    principalId: Principal;
    batchName: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addLedgerEntry(date: Time, category: string, amount: bigint, description: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createQuiz(title: string, questions: Array<Question>): Promise<bigint>;
    getAcademyInfo(): Promise<AcademyInfo | null>;
    getAllAttendance(): Promise<Array<AttendanceRecord>>;
    getAllBatches(): Promise<Array<Batch>>;
    getAllContactMessages(): Promise<Array<ContactMessage>>;
    getAllLedgerEntries(): Promise<Array<LedgerEntry>>;
    getAllQuizSubmissions(): Promise<Array<QuizSubmission>>;
    getAllQuizzes(): Promise<Array<Quiz>>;
    getAllStudents(): Promise<Array<Student>>;
    getAttendanceForStudent(studentId: Principal): Promise<Array<AttendanceRecord>>;
    getBatch(batchName: string): Promise<Batch | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyQuizSubmissions(): Promise<Array<QuizSubmission>>;
    getPendingFeeStudents(): Promise<Array<Student>>;
    getQuiz(quizId: bigint): Promise<Quiz | null>;
    getStudent(studentId: Principal): Promise<Student>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    recordAttendance(record: AttendanceRecord): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitContactMessage(name: string, email: string, message: string): Promise<bigint>;
    submitQuiz(quizId: bigint, answers: Array<[bigint, string]>): Promise<bigint>;
    updateAcademyInfo(info: AcademyInfo): Promise<void>;
    updateBatch(batch: Batch): Promise<void>;
    updateStudent(student: Student): Promise<void>;
}
