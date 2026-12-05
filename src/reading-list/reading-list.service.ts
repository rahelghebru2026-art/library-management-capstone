import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class ReadingListService {
  constructor(private prisma: PrismaService) {}

  // ADD BOOK TO READING LIST
  async addBook(userId: string, bookId: string) {
    // Check whether the book exists
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    try {
      return await this.prisma.readingList.create({
        data: {
          userId,
          bookId,
        },
        include: {
          book: {
            include: {
              genre: true,
            },
          },
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError
      ) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'This book is already in your reading list',
          );
        }
      }

      throw error;
    }
  }

  // GET USER'S READING LIST
  async getMyReadingList(userId: string) {
    return this.prisma.readingList.findMany({
      where: {
        userId,
      },

      include: {
        book: {
          include: {
            genre: true,
          },
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // REMOVE BOOK FROM READING LIST
  async removeBook(userId: string, bookId: string) {
    const readingListItem =
      await this.prisma.readingList.findUnique({
        where: {
          userId_bookId: {
            userId,
            bookId,
          },
        },
      });

    if (!readingListItem) {
      throw new NotFoundException(
        'Book not found in your reading list',
      );
    }

    await this.prisma.readingList.delete({
      where: {
        userId_bookId: {
          userId,
          bookId,
        },
      },
    });

    return {
      message: 'Book removed from your reading list successfully',
    };
  }
}