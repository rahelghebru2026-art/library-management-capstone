# Library Management System

A full-stack library management application that helps readers discover books, manage reading lists, request books, reserve library spaces, and review books. Librarians can manage the catalog, borrowing requests, and space bookings.

## 1. Project Overview

This project was developed as a full-stack software engineering capstone project.

It provides a platform for managing library activities through a REST API and a React-based user interface.

### Technologies Used

**Backend**
- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- Neon Database
- JWT Authentication
- bcrypt
- class-validator

**Frontend**
- React
- TypeScript
- Vite
- CSS

**Development Tools**
- Git and GitHub
- Visual Studio Code
- npm

## 2. Main Features

### Book Catalog
- Browse available books.
- Search books by title or author.
- Filter books by genre.
- View book details and availability.
- Librarians can create, update, and delete books.

### Authentication and Authorization
- User registration and login.
- Password hashing with bcrypt.
- JWT-based authentication.
- Role-based access control.
- Two roles: PATRON and LIBRARIAN.

### Reading List
- Patrons can add books to their reading lists.
- View saved books.
- Remove books from their reading lists.

### Borrowing Management
- Patrons can submit borrowing requests.
- Patrons can view their requests.
- Librarians can approve or reject requests.
- Librarians can mark books as borrowed or returned.
- Available book copies are updated during borrowing and returning.
- Borrowing operations use database transactions.

### Library Space Booking
- View available library spaces.
- Patrons can request space bookings.
- Patrons can cancel their own bookings.
- Librarians can confirm or cancel bookings.
- The system checks booking time conflicts to prevent overlapping reservations.

### Advanced Feature: Book Reviews and Ratings
- Authenticated users can submit book reviews.
- Users can rate books from 1 to 5 stars.
- Users can view reviews and average ratings.
- Users can update and delete their own reviews.
- Duplicate reviews for the same book by the same user are prevented.

## 3. Project Structure

```text
library-management-capstone/
└── api/
    ├── src/
    │   ├── auth/
    │   ├── books/
    │   ├── genres/
    │   ├── reading-list/
    │   ├── borrow-requests/
    │   ├── spaces/
    │   ├── bookings/
    │   ├── reviews/
    │   └── prisma/
    ├── prisma/
    │   └── schema.prisma
    ├── test/
    ├── frontend/
    │   ├── src/
    │   ├── public/
    │   └── package.json
    ├── .env.example
    ├── package.json
    └── README.md