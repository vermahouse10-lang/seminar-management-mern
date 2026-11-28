# Seminar Management System (MERN)

A role-based web app that replaces manual seminar management in an academic department: unique topic allocation, guide approval, PPT submission tracking and multi-stage evaluation.

> Team project (Mar–Apr 2025, team of 4, mentor: Dr. Somya Dubey). This repository is a clean, simplified rebuild of the system for portfolio purposes.

## Roles and workflow
| Role | What they can do |
|---|---|
| **Student** | Register, propose up to 3 topics (first-come-first-served; a title can be held by only one student), upload PPTs for Reviews 2 and 3 after approval, view marks and feedback |
| **Faculty (Guide)** | Approve or reject topics of assigned students, download PPTs, enter marks (0–100) and feedback for Reviews 1–3 |
| **Coordinator** | Pair students with guides, delete users, view aggregated progress report. Created with a seed script (cannot self-register) |

## Tech stack
- **Frontend:** React.js (Vite), plain CSS
- **Backend:** Node.js, Express.js, REST APIs
- **Database:** MongoDB with Mongoose
- **Security:** JWT authentication, bcrypt password hashing (`bcryptjs`), role-based route guards
- **Uploads:** Multer (.ppt/.pptx only, 20 MB limit)

## Key design points
- **Unique topic allocation:** a partial unique index on the lower-cased title (active topics only). The database, not the UI, resolves the "who got it first" race.
- **Approval flow:** approving one topic releases the student's other pending proposals; rejecting frees the title for others.
- **Authorization:** guides can only act on their own assigned students; files can be downloaded only by the owner, their guide or a coordinator.

## Run locally
Requires Node.js 18+ and MongoDB running locally (or an Atlas URI).

```bash
# Backend
cd backend
cp .env.example .env        # set a long random JWT_SECRET
npm install
npm run seed                # creates the coordinator account
npm start                   # http://localhost:5000

# Frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

## API overview
| Method | Endpoint | Role |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | public |
| POST / GET | /api/topics, /api/topics/mine | student |
| GET / PATCH | /api/topics/assigned, /api/topics/:id/decision | faculty |
| POST / GET | /api/submissions, /api/submissions/:id/file | student / any (authorized) |
| POST / GET | /api/evaluations, /api/evaluations/mine | faculty / student |
| GET | /api/reports/my-students, /api/reports/summary | faculty / coordinator |
| GET / PATCH / DELETE | /api/users, /api/users/:id/guide, /api/users/:id | coordinator |

## Possible improvements
Deployment (e.g., AWS), Material-UI styling, automated tests, email notifications, CSV export of reports.
