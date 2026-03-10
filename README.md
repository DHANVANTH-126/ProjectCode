# Centralized Digital Document Management System (DMS)

A production-ready, full-stack web application for organizations to store, manage, retrieve, share, and approve documents securely with automated workflows and role-based access control.

## Tech Stack

| Layer          | Technology                          |
|----------------|-------------------------------------|
| **Frontend**   | React 18, Tailwind CSS 3, Vite, Axios, React Router 7 |
| **Backend**    | Node.js, Express 4                  |
| **Database**   | PostgreSQL + Sequelize ORM          |
| **Auth**       | JWT + bcryptjs                      |
| **Storage**    | Local file storage (S3-ready)       |
| **Email**      | Nodemailer                          |

## Architecture

```
React Frontend  →  REST API (Express)  →  PostgreSQL  →  File Storage
```

## Quick Start

### Prerequisites
- Node.js ≥ 18
- PostgreSQL ≥ 14
- npm or yarn

### 1. Setup Database

```bash
# Create PostgreSQL database
psql -U postgres -c "CREATE DATABASE dms_database;"
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env          # Edit with your DB credentials
npm install
npm run seed                  # Seeds test users (optional)
npm start                     # Starts on port 5000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev                   # Starts on port 5173
```

### 4. Open Application

Navigate to [http://localhost:5173](http://localhost:5173)

## Test Accounts

| Email                  | Password      | Role              |
|------------------------|---------------|-------------------|
| admin@dms.com          | password123   | System Admin      |
| manager@dms.com        | password123   | Department Manager|
| approver@dms.com       | password123   | Senior Approver   |
| contributor@dms.com    | password123   | Contributor       |
| viewer@dms.com         | password123   | Viewer            |
| external@partner.com   | password123   | External          |

## Core Features

### Authentication & RBAC
- JWT authentication with bcrypt password hashing
- 6 user roles: Admin, Manager, Senior Approver, Contributor, Viewer, External
- Role-based navigation, API access control, and data filtering

### Document Management
- Drag-and-drop file upload (PDF, DOCX, images)
- Document versioning, metadata, and tags
- RBAC-filtered document listing
- Secure download and preview

### Workflow Approval
- Multi-step approval chains: Employee → Manager → Final Approver
- Status tracking: Draft → Pending Approval → Approved / Rejected
- Email + in-app notifications on approval actions
- Comment threads on approvals/rejections

### Smart Search
- Full-text search across filename and description
- Filter by tags, department, status, and date range
- RBAC-filtered results

### Secure Document Sharing
- Generate secure share links with UUID tokens
- Password-protected access
- Configurable expiry time
- Download permission control

### Notification System
- Real-time in-app notification panel (polled every 30s)
- Email notifications via Nodemailer
- Automated reminders for 24-hour pending approvals

### Dashboard & Analytics
- Role-specific dashboards (Admin, Manager, User)
- Statistics: total users, documents, active workflows, approved/rejected counts
- Document status breakdown visualization
- Recent activity feed

### Audit Logging
- Tracks: Login, Register, Upload, Edit, Delete, Download, Approve, Reject, Share
- Filterable by action type, user, and date range
- Admin-only access with paginated table view

## API Endpoints

| Method | Endpoint                   | Auth | Description                    |
|--------|----------------------------|------|--------------------------------|
| POST   | /api/auth/register         | No   | User registration              |
| POST   | /api/auth/login            | No   | User login                     |
| GET    | /api/auth/profile          | Yes  | Get current user               |
| POST   | /api/documents/upload      | Yes  | Upload document                |
| GET    | /api/documents             | Yes  | List documents (RBAC filtered) |
| GET    | /api/documents/:id         | Yes  | Get document details           |
| PUT    | /api/documents/:id         | Yes  | Update document metadata       |
| DELETE | /api/documents/:id         | Yes  | Delete document                |
| GET    | /api/documents/:id/download| Yes  | Download document file         |
| POST   | /api/workflow/start        | Yes  | Start approval workflow        |
| POST   | /api/workflow/approve      | Yes  | Approve workflow               |
| POST   | /api/workflow/reject       | Yes  | Reject workflow                |
| GET    | /api/workflow              | Yes  | List workflows                 |
| GET    | /api/search                | Yes  | Search documents               |
| POST   | /api/share                 | Yes  | Create share link              |
| POST   | /api/share/:token          | No   | Access shared document         |
| GET    | /api/share/:token/download | No   | Download shared document       |
| GET    | /api/notifications         | Yes  | Get notifications              |
| PUT    | /api/notifications/:id/read| Yes  | Mark notification as read      |
| PUT    | /api/notifications/read-all| Yes  | Mark all as read               |
| GET    | /api/audit                 | Yes  | Get audit logs (admin)         |
| GET    | /api/admin/dashboard       | Yes  | Admin dashboard stats          |
| GET    | /api/admin/users           | Yes  | List users (admin)             |
| POST   | /api/admin/users           | Yes  | Create user (admin)            |
| PUT    | /api/admin/users/:id       | Yes  | Update user (admin)            |
| DELETE | /api/admin/users/:id       | Yes  | Delete user (admin)            |

## Project Structure

```
backend/
├── config/          # Database configuration
├── controllers/     # Request handlers (8 controllers)
├── middleware/       # Auth, RBAC, Upload middleware
├── models/          # Sequelize models (7 models)
├── routes/          # Express route definitions
├── seeds/           # Database seed script
├── services/        # Email & reminder services
├── utils/           # Audit logger utility
├── server.js        # Application entry point
└── .env             # Environment variables

frontend/
├── src/
│   ├── components/  # Reusable UI components
│   ├── hooks/       # Custom React hooks
│   ├── layouts/     # Dashboard layout
│   ├── pages/       # Page components (11 pages)
│   ├── services/    # API service (Axios)
│   ├── App.jsx      # Router configuration
│   ├── main.jsx     # Application entry
│   └── index.css    # Tailwind + design system
├── index.html
├── vite.config.js
└── tailwind.config.js
```

## Deployment

### Frontend (Vercel)
```bash
cd frontend && npm run build   # Creates dist/
# Deploy dist/ to Vercel
```

### Backend (Docker)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

### Database
Deploy PostgreSQL on Railway, Supabase, or AWS RDS.

### Environment Variables
Configure all `.env` variables in your hosting platform's environment settings.

## Security

- JWT token authentication with expiry
- bcrypt password hashing (12 rounds)
- Role-based access control on all endpoints
- File upload type validation (whitelist)
- File size limits (50MB max)
- Token-based secure document sharing with expiry
- CORS configured for frontend origin only
- SQL injection prevention via Sequelize ORM

## License

MIT
