# Deployment Guide

## Application Architecture

The Library Management System consists of:

- Backend: NestJS and TypeScript REST API.
- Frontend: React, TypeScript, and Vite.
- Database: PostgreSQL hosted on Neon.

## Environment Variables

### Backend

Create an `.env` file in the backend directory:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secret_key"
PORT=3001