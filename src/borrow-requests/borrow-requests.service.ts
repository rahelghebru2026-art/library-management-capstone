import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { BorrowStatus, Prisma } from '@prisma/client';

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  // 1. Patron submits a borrowing request
  async createRequest(userId: string, bookId: string) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    if (book.availableCopies < 1) {
      throw new BadRequestException('This book is currently unavailable');
    }

    const existingRequest = await this.prisma.borrowRequest.findFirst({
      where: {
        userId,
        bookId,
        status: {
          in: [
            BorrowStatus.PENDING,
            BorrowStatus.APPROVED,
            BorrowStatus.BORROWED,
          ],
        },
      },
    });

    if (existingRequest) {
      throw new ConflictException(
        'You already have an active request for this book',
      );
    }

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId,
      },
      include: {
        book: true,
      },
    });
  }

  // 2. Patron views their own requests
  async getMyRequests(userId: string) {
    const requests = await this.prisma.borrowRequest.findMany({
      where: { userId },
      include: {
        book: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const now = new Date();

    return requests.map((request) => ({
      ...request,
      isOverdue:
        request.status === BorrowStatus.BORROWED &&
        request.dueDate !== null &&
        request.dueDate < now,
    }));
  }

  // 3. Librarian views all requests
  async getAllRequests() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        book: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // 4. Librarian approves a request
  async approveRequest(requestId: string) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.borrowRequest.findUnique({
        where: { id: requestId },
      });

      if (!request) {
        throw new NotFoundException('Borrow request not found');
      }

      if (request.status !== BorrowStatus.PENDING) {
        throw new BadRequestException(
          'Only pending requests can be approved',
        );
      }

      // Atomically reserve one available copy.
      const inventoryUpdate = await tx.book.updateMany({
        where: {
          id: request.bookId,
          availableCopies: {
            gt: 0,
          },
        },
        data: {
          availableCopies: {
            decrement: 1,
          },
        },
      });

      if (inventoryUpdate.count !== 1) {
        throw new ConflictException('No available copies remain');
      }

      // Give the patron 14 days to return the book.
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);

      return tx.borrowRequest.update({
        where: { id: requestId },
        data: {
          status: BorrowStatus.APPROVED,
          dueDate,
        },
        include: {
          book: true,
        },
      });
    });
  }

  // 5. Librarian rejects a request
  async rejectRequest(requestId: string) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Borrow request not found');
    }

    if (request.status !== BorrowStatus.PENDING) {
      throw new BadRequestException(
        'Only pending requests can be rejected',
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id: requestId },
      data: {
        status: BorrowStatus.REJECTED,
      },
    });
  }

  // 6. Librarian marks an approved request as borrowed
  async markAsBorrowed(requestId: string) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Borrow request not found');
    }

    if (request.status !== BorrowStatus.APPROVED) {
      throw new BadRequestException(
        'Only approved requests can be marked as borrowed',
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id: requestId },
      data: {
        status: BorrowStatus.BORROWED,
      },
    });
  }

  // 7. Librarian records the book return
  async returnBook(requestId: string) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.borrowRequest.findUnique({
        where: { id: requestId },
      });

      if (!request) {
        throw new NotFoundException('Borrow request not found');
      }

      if (
        request.status !== BorrowStatus.BORROWED &&
        request.status !== BorrowStatus.OVERDUE
      ) {
        throw new BadRequestException(
          'Only borrowed or overdue books can be returned',
        );
      }

      await tx.book.update({
        where: { id: request.bookId },
        data: {
          availableCopies: {
            increment: 1,
          },
        },
      });

      return tx.borrowRequest.update({
        where: { id: requestId },
        data: {
          status: BorrowStatus.RETURNED,
          returnDate: new Date(),
        },
        include: {
          book: true,
        },
      });
    });
  }
}