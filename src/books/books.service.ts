import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { QueryBookDto } from './dto/query-book.dto';

import { Prisma } from '@prisma/client';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  // CREATE BOOK
  async create(dto: CreateBookDto) {
    const genre = await this.prisma.genre.findUnique({
      where: { id: dto.genreId },
    });

    if (!genre) {
      throw new NotFoundException('Genre not found');
    }

    const totalCopies = dto.totalCopies ?? 1;

    try {
      return await this.prisma.book.create({
        data: {
          title: dto.title.trim(),
          author: dto.author.trim(),
          isbn: dto.isbn?.trim() || null,
          publishedYear: dto.publishedYear,
          totalCopies,
          availableCopies: totalCopies,
          description: dto.description,
          coverImage: dto.coverImage,
          genre: {
            connect: { id: dto.genreId },
          },
        },
        include: {
          genre: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('A book with this ISBN already exists');
      }

      throw error;
    }
  }

  // GET ALL BOOKS WITH SEARCH, FILTER AND PAGINATION
  async findAll(query: QueryBookDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const skip = (page - 1) * limit;

    const where: Prisma.BookWhereInput = {
      AND: [
        query.genreId
          ? { genreId: query.genreId }
          : {},

        query.search
          ? {
              OR: [
                {
                  title: {
                    contains: query.search,
                    mode: 'insensitive',
                  },
                },
                {
                  author: {
                    contains: query.search,
                    mode: 'insensitive',
                  },
                },
              ],
            }
          : {},
      ],
    };

    const [books, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        skip,
        take: limit,
        include: {
          genre: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),

      this.prisma.book.count({ where }),
    ]);

    return {
      data: books,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // GET ONE BOOK
  async findOne(id: string) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: {
        genre: true,
        _count: {
          select: {
            reviews: true,
          },
        },
      },
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return book;
  }

  // UPDATE BOOK
  async update(id: string, dto: UpdateBookDto) {
    const existingBook = await this.prisma.book.findUnique({
      where: { id },
    });

    if (!existingBook) {
      throw new NotFoundException('Book not found');
    }

    if (dto.genreId) {
      const genre = await this.prisma.genre.findUnique({
        where: { id: dto.genreId },
      });

      if (!genre) {
        throw new NotFoundException('Genre not found');
      }
    }

    const totalCopies = dto.totalCopies ?? existingBook.totalCopies;

    const borrowedCopies =
      existingBook.totalCopies - existingBook.availableCopies;

    if (totalCopies < borrowedCopies) {
      throw new BadRequestException(
        'Total copies cannot be less than the number of borrowed copies',
      );
    }

    try {
      return await this.prisma.book.update({
        where: { id },
        data: {
          title: dto.title?.trim(),
          author: dto.author?.trim(),
          isbn: dto.isbn === undefined
            ? undefined
            : dto.isbn.trim() || null,
          publishedYear: dto.publishedYear,
          totalCopies: dto.totalCopies,
          availableCopies: dto.totalCopies === undefined
            ? undefined
            : totalCopies - borrowedCopies,
          description: dto.description,
          coverImage: dto.coverImage,
          genre: dto.genreId
            ? {
                connect: { id: dto.genreId },
              }
            : undefined,
        },
        include: {
          genre: true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('A book with this ISBN already exists');
      }

      throw error;
    }
  }

  // DELETE BOOK
  async remove(id: string) {
    await this.findOne(id);

    try {
      await this.prisma.book.delete({
        where: { id },
      });

      return {
        message: 'Book deleted successfully',
      };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new ConflictException(
          'Cannot delete a book with existing borrowing records',
        );
      }

      throw error;
    }
  }
}