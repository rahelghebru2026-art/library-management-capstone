# Deployment Guide

## 1. Application Architecture

The Library Management System is a full-stack web application consisting of:

- **Frontend:** React, TypeScript, and Vite.
- **Backend:** NestJS and TypeScript REST API.
- **Database:** PostgreSQL hosted on Neon.
- **Frontend Hosting:** Vercel.
- **Backend Hosting:** Render.
- **Version Control:** Git and GitHub.

## 2. Environment Variables

Environment variables are required to connect the application to its database and configure authentication.

### Backend Environment Variables

Create an `.env` file in the backend project directory.

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secret_key"
PORT=3001
```

- `DATABASE_URL`: PostgreSQL database connection string from Neon.
- `JWT_SECRET`: Secret used for JWT authentication.
- `PORT`: Local backend development port. Render provides its own production port.

**Security:** Never commit `.env` files, database credentials, or JWT secrets to GitHub.

### Frontend Environment Variables

Create a `.env` file inside the `frontend` directory.

```env
VITE_API_URL=http://localhost:3001
```

This variable specifies the backend API address used by the frontend during local development.

## 3. Local Development Setup

### Prerequisites

- Node.js
- npm
- Git
- PostgreSQL database
- A code editor such as Visual Studio Code

### Backend Setup

Clone the GitHub repository:

```bash
git clone https://github.com/rahelghebru2026-art/library-management-capstone.git
```

Navigate into the project:

```bash
cd library-management-capstone
```

Install dependencies:

```bash
npm install
```

Configure the backend `.env` file.

Generate the Prisma client:

```bash
npx prisma generate
```

Apply database migrations:

```bash
npx prisma migrate dev
```

Start the backend:

```bash
npm run start:dev
```

### Frontend Setup

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure the frontend `.env` file with the local backend URL.

Start the frontend:

```bash
npm run dev
```

The frontend and backend should now be running locally.

## 4. Database Deployment

The application uses PostgreSQL hosted on Neon.

The backend connects to the database through the `DATABASE_URL` environment variable.

Prisma ORM manages database models, migrations, and database access.

For production deployment, configure the production database connection in the hosting service's environment variables. Apply production migrations using:

```bash
npx prisma migrate deploy
```

## 5. Backend Deployment — Render

The backend is hosted on Render.

Deployment configuration:

- **Service:** `library-management-api`
- **Hosting Platform:** Render
- **Build Command:**

```bash
npm install --include=dev && npx prisma generate && npm run build
```

- **Start Command:**

```bash
npm run start:prod
```

Configure the required environment variables in the Render dashboard:

- `DATABASE_URL`
- `JWT_SECRET`
- `NODE_ENV=production`

Render provides the production `PORT` environment variable.

**Backend URL:**

https://library-management-capstone.onrender.com

## 6. Frontend Deployment — Vercel

The frontend is hosted on Vercel.

Deployment configuration:

- **Hosting Platform:** Vercel
- **Framework:** Vite
- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

Configure the following environment variable in Vercel:

```env
VITE_API_URL=https://library-management-capstone.onrender.com
```

The frontend uses this variable to communicate with the deployed backend.

**Frontend URL:**

https://library-management-capstone.vercel.app

## 7. Source Code Repository

GitHub repository:

https://github.com/rahelghebru2026-art/library-management-capstone

## 8. Deployment Verification

The deployed backend was verified by accessing the books API endpoint and confirming that it returned book collection data.

The deployed frontend was also opened successfully, and the book collection was confirmed to load.

Additional verification of authentication, borrowing, reading lists, reviews, and study-space booking should be performed on the deployed application.

## 9. Security Considerations

- Environment variables are used for sensitive configuration.
- Database credentials and JWT secrets must not be committed to GitHub.
- Authentication uses JWT.
- Passwords are hashed before storage.
- Role-based authorization protects restricted operations.

## 10. Future Deployment Improvements

Potential improvements include:

- Automated deployment checks.
- Expanded production monitoring and logging.
- Automated backups and database recovery procedures.
- Additional integration and unit tests.
- Improved error monitoring.