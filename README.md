# Library Management System

A full-stack web application designed to simplify library operations and improve access to library resources. The system provides book catalog management, user authentication, personal reading lists, borrowing requests, study-space reservations, and book reviews.

## 1. Project Overview

The Library Management System is a web-based platform that helps libraries organize their resources and manage interactions with readers.

Users can explore available books, search the catalog, maintain personal reading lists, request books, reserve study spaces, and share reviews.

Librarians have administrative capabilities to manage books, borrowing requests, and study-space reservations.

## 2. Project Objectives

- Digitize library resource management.
- Make book discovery and access easier.
- Simplify borrowing and returning processes.
- Improve communication between library users and librarians.
- Provide an organized system for managing study-space reservations.
- Encourage reading through reviews and ratings.

## 3. Main Features

### Authentication and Authorization

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control for Patrons and Librarians.

### Book Catalog

- Browse available books.
- Search books by title and author.
- Filter books by genre.
- View book information and availability.
- Librarian book management.

### Personal Reading List

- Add books to a personal reading list.
- View saved books.
- Remove books from the list.

### Borrowing Management

- Submit book borrowing requests.
- Track borrowing request status.
- Librarian approval and management.
- Borrowing and returning workflow.
- Automatic book availability updates.

### Study-Space Booking

- Submit study-space reservations.
- Prevent overlapping bookings.
- Allow users to cancel their reservations.
- Allow librarians to manage bookings.

### Book Reviews and Ratings

- Submit ratings from 1 to 5.
- Write book comments and reviews.
- View average ratings.
- Manage personal reviews.
- Prevent duplicate reviews by the same user for a book.

### Administrative Dashboard

- Manage borrowing requests.
- Manage study-space reservations.
- Perform librarian operations.

## 4. Technology Stack

### Frontend

- React
- TypeScript
- Vite

### Backend

- Node.js
- NestJS
- TypeScript
- Prisma ORM

### Database

- PostgreSQL
- Neon Database

### Authentication and Security

- JSON Web Tokens (JWT)
- bcrypt password hashing
- Role-based authorization

### Deployment

- Vercel – Frontend hosting
- Render – Backend hosting
- Neon – Hosted PostgreSQL database

## 5. Project Architecture

The application follows a frontend-backend architecture.

- **Frontend:** React provides the user interface and communicates with the backend through HTTP API requests.
- **Backend:** NestJS handles API requests, authentication, authorization, and application business logic.
- **ORM:** Prisma manages database queries and interactions.
- **Database:** PostgreSQL, hosted on Neon, stores application data.
- **Security:** JWT authentication and role-based authorization protect restricted operations.

## 6. Database Design

The database supports the main application entities, including:

- Users
- Books
- Genres
- Reading Lists
- Borrowing Records
- Space Bookings
- Reviews

Relationships between entities help maintain data consistency and support the application's core workflows.

## 7. Sustainable Development Goals (SDG) Alignment

### SDG 4: Quality Education

The Library Management System contributes to SDG 4 by supporting access to educational resources through an organized digital library platform.

The application allows users to discover books, maintain personal reading lists, submit borrowing requests, and access organized study-space reservations. These functionalities can support learning, reading habits, and access to educational materials.

### SDG 10: Reduced Inequalities

The project aligns with SDG 10 by aiming to make library services easier to access and manage through a digital platform.

Features such as online book discovery, borrowing requests, and study-space reservations provide an organized way for users to interact with library services.

### Expected Contribution

The project demonstrates how technology can improve the organization and accessibility of library resources. Its intended contribution is to support more convenient access to educational materials and library services.

## 8. Installation and Setup

### Prerequisites

- Node.js
- npm
- PostgreSQL database or Neon Database account
- Git

### Clone the Repository

```bash
git clone https://github.com/rahelghebru2026-art/library-management-capstone.git
cd library-management-capstone
```

The repository root contains the backend application and the `frontend` directory.

### Backend Setup

From the repository root, install the backend dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` as a reference.

The backend requires the following environment variables:

- `DATABASE_URL`: PostgreSQL database connection string.
- `JWT_SECRET`: Secret key used to sign and verify authentication tokens.
- `PORT`: Port on which the backend server runs (default: 3001).

Use your own database credentials and a secure JWT secret in your local `.env` file. Never commit your actual `.env` file to GitHub.

Generate the Prisma client:

```bash
npx prisma generate
```

Run database migrations:

```bash
npx prisma migrate dev
```

Start the backend development server:

```bash
npm run start:dev
```

The backend runs locally on:

```text
http://localhost:3001
```

### Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file containing:

```env
VITE_API_URL=http://localhost:3001
```

Start the frontend development server:

```bash
npm run dev
```

## 9. Testing

The project includes unit tests and end-to-end (E2E) tests.

### Unit Tests

Run:

```bash
npm test
```

**Verified results:**

- 14 test suites passed.
- 102 tests passed.
- 0 failed tests.

### End-to-End Tests

Run:

```bash
npm run test:e2e
```

**Verified results:**

- 1 test suite passed.
- 3 tests passed.
- 0 failed tests.

The E2E tests verify:

- Application root endpoint.
- Book catalog endpoint.
- Genres endpoint.

### Backend Production Build

From the repository root, run:

```bash
npm run build
```

**Verified result:** Backend production build completed successfully.

### Frontend Production Build

From the frontend directory, run:

```bash
npm run build
```

**Verified result:** Frontend production build completed successfully.

## 10. Live Deployment

**Frontend:**  
https://library-management-capstone.vercel.app

**Backend:**  
https://library-management-capstone.onrender.com

**Source Code:**  
https://github.com/rahelghebru2026-art/library-management-capstone

**Database:** Neon PostgreSQL.

## 11. Future Improvements

Potential improvements include:

- Email notifications for borrowing and booking activities.
- Improved book recommendation functionality.
- Enhanced dashboard analytics.
- Additional search and filtering capabilities.
- Improved mobile responsiveness.
- Expanded automated end-to-end testing of complete user workflows.

## 12. Project Contribution

This project was developed individually as part of a Full-Stack Software Engineering learning program.

My individual contributions included:

- Project planning and requirements analysis.
- Database design and PostgreSQL integration using Prisma.
- Backend API development using NestJS and TypeScript.
- Frontend development using React and TypeScript.
- Authentication and role-based authorization.
- Implementation of book management, reading lists, borrowing workflows, study-space reservations, and reviews.
- Unit and end-to-end testing.
- Deployment using Vercel, Render, and Neon.
- Project documentation and version control using Git and GitHub.

A detailed Individual Contribution Log is included in the project submission documentation.

## 13. Application Screenshots

### Homepage and Book Catalog

![Homepage](screenshots/homepage.png)

### Authentication

![Authentication](screenshots/authentication.png)

### Reading List

![Reading List](screenshots/reading-list.png)

### Borrowing Management

![Borrowing](screenshots/borrowing.png)

### Administrative Dashboard

![Admin Dashboard](screenshots/admin-dashboard1.png)

![Admin Dashboard](screenshots/admin-dashboard2.png)

### Book Catalog

![Book Catalog](screenshots/book-catalog.png)

### Study-Space Booking

![Study Space](screenshots/study-space_booking.png)

### Book Reviews and Ratings

![Book Reviews and Ratings](screenshots/book-reviews&rating1.png)

![Book Reviews and Ratings](screenshots/book-reviews&rating2.png)

---

**Project:** Library Management System  
**Development Type:** Full-Stack Web Application  
**Development Approach:** Individual Project  
**Status:** Deployed; backend and frontend production builds and automated tests successfully verified.