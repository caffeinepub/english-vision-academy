# English Vision Academy

## Current State
New project — no existing code.

## Requested Changes (Diff)

### Add
- **Student Management**: student name, joining date, batch name, fees amount, fee status/recall
- **Attendance**: per-student daily attendance tracking, mark present/absent
- **SMS for Absent**: alert/note when student is marked absent (no external SMS; stored notification log since email is disabled)
- **Chat Us**: contact form with name, message, stored inquiries viewable by admin
- **Address & Website**: academy info page with address and website details
- **Batch Management**: create and manage batches, assign students to batches
- **Income / Expenses**: ledger to track income and expense entries with date, category, amount, notes
- **Online Quiz**: admin creates quizzes with multiple-choice questions; students take quizzes and see scores
- **Fees Recall**: list of students with overdue/pending fees
- **Authorization**: admin login for managing all data; students can log in to take quizzes and view their own info

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: Students CRUD, Batches CRUD, Attendance records, Fee tracking, Income/Expenses ledger, Quiz (questions + submissions), Contact messages, Academy info
2. Frontend: Dashboard with sidebar nav; pages for Students, Batches, Attendance, Fees/Recall, Income/Expenses, Quiz (admin + student view), Chat Us, Academy Info
3. Authorization component for admin/student roles
4. Role-based access: admin sees all; students see own profile and quizzes
