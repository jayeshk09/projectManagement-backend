# Project Management Backend

A REST API for a project and task management application built with Node.js, Express, MongoDB, and JWT authentication. It supports user authentication, email verification, password reset, project membership, role-based project permissions, and task management inside projects.

## Features

- User registration and login with JWT access and refresh tokens
- Email verification and resend verification flow
- Forgot password and reset password flow
- Authenticated current-user and logout endpoints
- Project CRUD
- Project member management with roles
- Role-based project permissions
- Task CRUD inside projects
- Task assignment to project members
- Task status tracking with `todo`, `in_progress`, and `done`
- Centralized API response and error handling
- Request validation with `express-validator`

## Tech Stack

- Node.js
- Express 5
- MongoDB
- Mongoose
- JSON Web Tokens
- bcrypt
- Nodemailer
- Mailgen
- Express Validator
- Cookie Parser
- CORS

## Project Structure

```txt
src/
  controller/       Route handlers for auth, projects, tasks, health checks
  db/               MongoDB connection setup
  middlewares/      Auth, validation, and upload middlewares
  models/           Mongoose schemas and models
  routes/           Express route definitions
  utils/            API response/error helpers, mail, constants
  validators/       Request validation rules
  app.js            Express app configuration
  index.js          Server entry point
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB database connection string
- Mailtrap or another SMTP provider for email flows

### Installation

```bash
git clone <your-repository-url>
cd projectmanagement
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/projectmanagement

CORS_ORIGIN=http://localhost:5173

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d

FORGOT_PASSWORD_REDIRECT_URL=http://localhost:5173/reset-password

MAILTRAP_SMTP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_SMTP_PORT=2525
MAILTRAP_SMTP_USER=your_mailtrap_user
MAILTRAP_SMTP_PASS=your_mailtrap_password
```

### Run the Server

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

The API will run at:

```txt
http://localhost:3000
```

## API Overview

### Health Check

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/v1/healthcheck` | Check if the server is running |

### Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Register a new user |
| POST | `/api/v1/auth/login` | Login with email or username |
| GET | `/api/v1/auth/verify-email/:verificationToken` | Verify user email |
| POST | `/api/v1/auth/refresh-token` | Refresh access token |
| POST | `/api/v1/auth/forgot-password` | Request password reset email |
| POST | `/api/v1/auth/reset-password/:resetToken` | Reset password |
| POST | `/api/v1/auth/logout` | Logout current user |
| GET | `/api/v1/auth/current-user` | Get logged-in user |
| POST | `/api/v1/auth/change-password` | Change current password |
| POST | `/api/v1/auth/resend-email-verification` | Resend verification email |

### Projects

All project endpoints require authentication.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/v1/projects` | Get projects for the current user |
| POST | `/api/v1/projects` | Create a new project |
| GET | `/api/v1/projects/:projectId` | Get project details |
| PATCH | `/api/v1/projects/:projectId` | Update project details |
| DELETE | `/api/v1/projects/:projectId` | Delete a project |

### Project Members

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/v1/projects/:projectId/members` | Get project members |
| POST | `/api/v1/projects/:projectId/members` | Add or update a project member |
| PATCH | `/api/v1/projects/:projectId/members/:userId/role` | Update member role |
| DELETE | `/api/v1/projects/:projectId/members/:userId` | Remove member from project |

### Tasks

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/v1/projects/:projectId/tasks` | Get project tasks |
| POST | `/api/v1/projects/:projectId/tasks` | Create a task |
| GET | `/api/v1/projects/:projectId/tasks/:taskId` | Get task details |
| PATCH | `/api/v1/projects/:projectId/tasks/:taskId` | Update a task |
| DELETE | `/api/v1/projects/:projectId/tasks/:taskId` | Delete a task |

## Roles

The project supports these member roles:

| Role | Description |
| --- | --- |
| `admin` | Full access to manage the project, members, and tasks |
| `project_admin` | Full access to manage the project, members, and tasks |
| `member` | Can view project data and update status for assigned tasks |

## Example Requests

### Register

```json
{
  "email": "jayesh@example.com",
  "username": "jayesh",
  "fullName": "Jayesh",
  "password": "password123"
}
```

### Create Project

```json
{
  "name": "Website Redesign",
  "description": "Project board for the redesign work"
}
```

### Add Project Member

```json
{
  "email": "teammate@example.com",
  "role": "member"
}
```

### Create Task

```json
{
  "title": "Build auth screens",
  "description": "Create login and register pages",
  "assignedTo": "USER_OBJECT_ID",
  "status": "todo"
}
```

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the server with nodemon |
| `npm start` | Start the server with Node.js |

## Notes

- Keep `.env` out of Git. It is already ignored in `.gitignore`.
- Use strong secrets for access and refresh tokens.
- Project tasks can only be assigned to users who are members of the project.
- Admin and project admin users can manage project members and tasks.

## License

ISC
