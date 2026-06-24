# Online Learning Management System — Architecture Plan

## Project Overview

**Product Name:** LMS Platform  
**Type:** Single-School Learning Management System  
**Architecture:** Monolithic (Backend) + SPA (Frontend)  
**Database:** PostgreSQL (NeonDB)  
**Auth:** JWT Access + Refresh Tokens  
**Payments:** Stripe (Phase 1)  
**Real-Time:** Phase 2 (Socket.io)  
**File Storage:** Local (`/uploads`)

## User Roles
1. Super Admin
2. School Admin
3. Teacher
4. Student
5. Parent
6. Guest Visitor

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Zustand, React Router, Framer Motion, Chart.js
- **Backend:** Node.js, Express.js, pg (PostgreSQL), JWT, bcrypt
- **Database:** PostgreSQL (NeonDB)
- **Payments:** Stripe

## System Architecture
```
Client Layer (React SPA)
    ↓ HTTPS / REST API
API Gateway (Express.js)
    ↓
Service Layer (Controllers → Services → Validators)
    ↓
Data Layer (pg → PostgreSQL + File System)
```

## Folder Structure
```
LMS/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── app.js
│   ├── uploads/ (videos, documents, images, certificates)
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/ (ui, layout, auth, course, exam, etc.)
│   │   ├── pages/ (public, admin, teacher, student, parent)
│   │   ├── hooks/
│   │   ├── store/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── database/
│   ├── schema.sql
│   └── seed.sql
├── scripts/
└── .gitignore
```

## Database: 39 Tables
Core: users, roles, permissions, user_roles, role_permissions, sessions, settings, activity_logs, audit_logs
Users: teachers, students, parents, student_parents, school_admins
Courses: course_categories, courses, course_modules, lessons, lesson_resources, enrollments
Assessments: assignments, submissions, quizzes, questions, question_options, quiz_attempts, quiz_answers, exams, exam_questions, exam_options, exam_attempts, exam_answers
Transactions: attendance, payments, certificates
Communication: notifications, messages, announcements, forum_topics, forum_posts
Admin: timetable

## API Design
- Base: `/api/v1`
- Auth: `/auth/*`
- Resources: `/users/*`, `/courses/*`, `/exams/*`, `/assignments/*`, etc.
- Standardized responses: `{ success, data, message, errors, meta }`

## Auth Flow
- Register → Verify email → Login → Access Token (15min) + Refresh Token (7d)
- httpOnly cookie for refresh, Bearer header for access
- Auto-refresh on 401 via Axios interceptor
- bcrypt (12 rounds), rate limiting, account lockout

## Development Phases
1. Foundation: Auth + RBAC + project scaffolding
2. Core LMS: Courses, modules, lessons, enrollments
3. Assessment: Exams, assignments, grading
4. Operations: Attendance, payments, certificates, analytics
5. Communication: Messaging, notifications, announcements
6. Polish: Dark mode, animations, responsive, error states
