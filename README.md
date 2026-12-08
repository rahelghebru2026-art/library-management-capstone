# Library Management System

A full-stack web application designed to simplify library operations and improve access to library resources. The system provides book catalog management, user authentication, reading lists, borrowing requests, study-space reservations, and book reviews.

## 1. Project Overview

The Library Management System is a web-based platform that helps libraries organize their resources and manage interactions with readers.

Users can explore available books, search the catalog, maintain personal reading lists, request books, reserve study spaces, and share reviews.

Librarians have administrative capabilities to manage books, borrowing requests, and space reservations.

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
- Automatic availability updates.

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

- The React frontend provides the user interface.
- The NestJS backend handles business logic and API requests.
- Prisma ORM manages communication with PostgreSQL.
- JWT authentication protects restricted endpoints.
- The Neon database stores application data.

## 6. Database Design

The database supports the main application entities, including:

- Users
- Books
- Genres
- Reading Lists
- Borrowing Records
- Space Bookings
- Reviews

The system uses relationships between entities to maintain data consistency.

## 7. Sustainable Development Goals (SDG) Alignment

### SDG 4: Quality Education

The project supports access to educational resources by providing a digital platform for discovering books, maintaining reading lists, requesting books, and organizing library resources.

### SDG 10: Reduced Inequalities

The platform aims to make library services more accessible and organized through digital book discovery, borrowing requests, and study-space reservations.

### Expected Impact

The project demonstrates how software engineering can contribute to better educational resource management and more accessible library services.

## 8. Installation and Setup

### Prerequisites

- Node.js
- npm
- PostgreSQL database
- Git

### Backend Setup

Navigate to the backend directory:

```bash
cd api
npm install
```

Create your `.env` file using `.env.example` as a reference.

Configure your database connection and JWT secret in the local environment file.

Generate the Prisma client:

```bash
npx prisma generate
```

Run database migrations:

```bash
npx prisma migrate dev
```

Start the backend:

```bash
npm run start:dev
```

### Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file containing:

```env
VITE_API_URL=http://localhost:3001
```

Start the frontend:

```bash
npm run dev
```

## 9. Testing

The project includes unit tests and end-to-end tests.

Run unit tests:

```bash
npm test
```

Run end-to-end tests:

```bash
npm run test:e2e
```

Test results should be evaluated separately for each test suite.

## 10. Live Deployment

**Frontend:** https://library-management-capstone.vercel.app

**Backend:** https://library-management-capstone.onrender.com

**Source Code:** https://github.com/rahelghebru2026-art/library-management-capstone

## 11. Future Improvements

Potential improvements include:

- Email notifications for borrowing and booking activities.
- Improved book recommendation functionality.
- Enhanced dashboard analytics.
- Additional search and filtering capabilities.
- Improved mobile responsiveness.
- Additional automated unit and integration tests.

## 12. Project Contribution

This project was developed individually as part of a Full-Stack Software Engineering learning program.

The implementation includes frontend development, backend API development, database design, authentication, authorization, testing, and deployment.

---

**Project:** Library Management System  
**Development Type:** Full-Stack Web Application  
**Status:** Deployed; testing and improvements ongoing.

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
![Study space](screenshots/study-space_booking.png)

### Book Reviews and Rating
![Book Reviews and Rating](screenshots/book-reviews&rating1.png)
![Book Reviews and Rating](screenshots/book-reviews&rating2.png)