

# 🎓 Engineering College Management System

A full-stack, responsive college management web app with role-based access for Students, Faculty (HOD & Professors), Admin/Staff, and Parents.

---

## 🔐 Authentication & Roles (Lovable Cloud)

- **Login/Signup** with email & password (role-based redirect)
- **5 User Roles**: Student, Professor, HOD, Admin, Parent
- Roles stored in a secure `user_roles` table with RLS policies
- Role-based dashboards — each user sees only what's relevant to them

---

## 📊 Dashboards (per role)

- **Student Dashboard**: Attendance %, upcoming classes, grades, fee status, notices
- **Professor Dashboard**: Classes today, pending attendance, grade submissions
- **HOD Dashboard**: Department overview, faculty performance, approvals
- **Admin Dashboard**: College-wide stats, student/faculty counts, fee collection summary
- **Parent Dashboard**: Child's attendance, grades, fee status, notices

---

## 📋 Core Modules

### 1. Student Management
- Student profiles with department, year, section, enrollment number
- Admission records and document tracking

### 2. Attendance Management
- Professors mark attendance per class/subject
- Students & parents view attendance percentage
- HOD views department-wide attendance reports

### 3. Grades & Results
- Professors upload marks (internal tests, assignments, exams)
- Students view grades per subject with GPA calculation
- Parents can view their child's academic performance

### 4. Fee Management
- Admin sets fee structures per department/year
- Students & parents view fee status (paid/pending/due date)
- Payment history and receipt generation

### 5. Timetable & Scheduling
- Admin/HOD creates class timetables per department & section
- Students and faculty view their daily/weekly schedules
- Exam timetable display

### 6. Events & Activities
- College events calendar (tech fests, workshops, seminars, sports)
- Event registration for students
- Photo/description for past events

### 7. Notices & Communication
- Admin/HOD can post announcements (college-wide or department-specific)
- Push notifications via toast/in-app alerts
- Notice board visible on all dashboards

### 8. Department Management
- List of departments (CSE, ECE, Mech, Civil, etc.)
- Faculty assignment to departments
- HOD assignment per department

---

## 🗄️ Database Tables (Supabase via Lovable Cloud)

- `profiles` — user info (name, phone, avatar)
- `user_roles` — secure role assignments
- `departments` — college departments
- `students` — student details linked to department/year
- `faculty` — faculty details linked to department
- `subjects` — subjects per department/semester
- `attendance` — daily attendance records
- `grades` — marks/results per student per subject
- `fees` — fee records and payment status
- `timetable` — class schedules
- `events` — college events
- `notices` — announcements
- `parent_student` — parent-child relationship mapping

---

## 🎨 Design & UX

- **Responsive**: Mobile-first design that works on phones and desktops
- **Sidebar navigation** on desktop, **bottom tab bar** on mobile
- **College branding**: Placeholder logo and colors (customizable later)
- Clean, modern UI using shadcn/ui components
- Dark/light mode toggle

---

## 📱 Pages

1. **Landing Page** — College info with login button
2. **Login Page** — Email/password with role detection
3. **Student Portal** — Dashboard, Attendance, Grades, Fees, Timetable, Events, Notices
4. **Faculty Portal** — Dashboard, Mark Attendance, Upload Grades, Timetable, Notices
5. **HOD Portal** — Department overview, Faculty management, Approvals
6. **Admin Panel** — Full management (students, faculty, departments, fees, events, notices)
7. **Parent Portal** — Child overview, Attendance, Grades, Fees

---

## 🚀 Implementation Order

1. Set up Lovable Cloud + Auth + Role system
2. Landing page + Login/Signup flow
3. Admin panel (manage departments, students, faculty)
4. Student dashboard & portal
5. Attendance module (faculty marks → student/parent views)
6. Grades & results module
7. Fee management
8. Timetable & events
9. Notices & announcements
10. Parent portal
11. Mobile responsiveness polish

