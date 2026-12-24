# CourseHub — Frontend

CourseHub is a full-stack online learning platform where students browse and enroll in courses, instructors publish and manage their own courses, and admins oversee users, enrollments, payments, and instructor applications.

This repository contains the **frontend** — a modern Next.js application that provides the public website, authentication flows, role-based dashboards, and Stripe-powered checkout.

## Live Demo

```
 client:https://project-client-flax.vercel.app/
 server:https://project-server-tan.vercel.app/
```

## Features

### Public

- Responsive marketing homepage with hero section
- Course catalog with search, category/level filters, sorting, and pagination
- Course details page with enrollment status and Stripe checkout flow
- Payment success/cancel pages

### Authentication

- Email/password sign up & login (Better Auth)
- Google OAuth sign-in
- JWT-based session management shared with the backend API
- 403 Unauthorized page for blocked accounts and missing permissions

### Student Dashboard

- My Enrollments — view enrolled courses and payment status
- Request Instructor — apply to become an instructor, track request status (pending / approved / rejected), cancel a pending request, and re-apply after rejection

### Instructor Dashboard

- Add Course — create courses with title, description, category, level, price, duration, and thumbnail
- My Courses — list own courses, edit course details
- My Students — view students enrolled in the instructor's courses with payment status

### Admin Dashboard

- Instructor Requests — review, approve, or reject instructor applications
- All Users — view all accounts, block/unblock users
- All Instructors — view instructor accounts, block/unblock
- All Courses — view all courses, delete courses
- All Enrollments — view every enrollment with payment details
- Payments — view all payment records with collected revenue

## Tech Stack

| Layer        | Technology                                      |
| ------------ | ----------------------------------------------- |
| Framework    | Next.js 16 (App Router, Turbopack)              |
| UI           | React 19, Tailwind CSS 4, DaisyUI, shadcn-style components (`src/components/ui`) |
| Auth         | Better Auth (email/password + Google, JWT plugin) |
| Icons        | lucide-react                                    |
| Backend API  | Express + MongoDB (separate `project_server`)   |
| Payments     | Stripe Checkout                                  |

## Project Structure

```
src/
├── app/
│   ├── (auth)/login, register/     # Auth pages
│   ├── courses/                    # Catalog + [id] details
│   ├── dashboard/
│   │   ├── student/                # Enrollments, Request Instructor
│   │   ├── instructor/             # Add Course, My Courses, My Students
│   │   └── admin/                  # Users, Instructors, Courses, Enrollments, Payments, Requests
│   ├── payment/                    # Stripe success/cancel
│   └── unauthorized/               # 403 page
├── components/
│   ├── datas/                      # API client functions (core.js = auth fetch)
│   └── shared/                     # Navbar, Footer, DashboardShell, cards
└── lib/
    ├── auth.js                     # Better Auth server config
    └── auth-client.js              # Better Auth client
```

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root:

```env
# Better Auth
BETTER_AUTH_SECRET=your-secret-key
BETTER_AUTH_URL=http://localhost:3000

# MongoDB (shared with backend)
MONGODB_URI=mongodb://your-mongodb-uri

# Backend API
NEXT_PUBLIC_SERVER_URL=http://localhost:5000

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
STRIPE_SECRET_KEY=sk_test_your_key

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

> Never commit real secrets. Use placeholders or a `.env.local` ignored by git.

## Run

```bash
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve production build
npm run lint     # ESLint
```

The frontend expects the backend API running at `NEXT_PUBLIC_SERVER_URL` (default `http://localhost:5000`).

## Roles

| Role        | Dashboard                                                        |
| ----------- | ---------------------------------------------------------------- |
| `student`   | `/dashboard/student` — enrollments, instructor requests          |
| `instructor`| `/dashboard/instructor` — courses, students                      |
| `admin`     | `/dashboard/admin` — users, instructors, courses, payments       |

`/dashboard` automatically redirects to the correct role dashboard based on the authenticated user's role.
