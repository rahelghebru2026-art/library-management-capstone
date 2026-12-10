import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { BooksService } from './books.service';
import { PrismaService } from '../prisma/prisma.service';

describe('BooksService', () => {
  let service: BooksService;

  const mockPrismaService = {
    genre: {
      findUnique: jest.fn(),
    },
    book: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a book when its genre exists', async () => {
      const dto = {
        title: '  Clean Code  ',
        author: '  Robert Martin  ',
        genreId: 'genre-1',
        totalCopies: 5,
      };

      const genre = { id: 'genre-1', name: 'Programming' };

      const createdBook = {
        id: 'book-1',
        title: 'Clean Code',
        author: 'Robert Martin',
        totalCopies: 5,
        availableCopies: 5,
      };

      mockPrismaService.genre.findUnique.mockResolvedValue(genre);
      mockPrismaService.book.create.mockResolvedValue(createdBook);

      const result = await service.create(dto as any);

      expect(mockPrismaService.genre.findUnique).toHaveBeenCalledWith({
        where: { id: 'genre-1' },
      });

      expect(mockPrismaService.book.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            title: 'Clean Code',
            author: 'Robert Martin',
            totalCopies: 5,
            availableCopies: 5,
          }),
        }),
      );

      expect(result).toEqual(createdBook);
    });

    it('should throw NotFoundException when the genre does not exist', async () => {
      mockPrismaService.genre.findUnique.mockResolvedValue(null);

      await expect(
        service.create({
          title: 'Clean Code',
          author: 'Robert Martin',
          genreId: 'missing-genre',
        } as any),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrismaService.book.create).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return books with pagination information', async () => {
      const books = [
        { id: 'book-1', title: 'Clean Code' },
        { id: 'book-2', title: 'The Pragmatic Programmer' },
      ];

      mockPrismaService.$transaction.mockResolvedValue([books, 12]);

      const result = await service.findAll({
        page: 1,
        limit: 2,
      } as any);

      expect(result).toEqual({
        data: books,
        pagination: {
          total: 12,
          page: 1,
          limit: 2,
          totalPages: 6,
        },
      });

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
    });

    it('should use default page and limit when they are not provided', async () => {
      mockPrismaService.$transaction.mockResolvedValue([[], 0]);

      const result = await service.findAll({} as any);

      expect(result.pagination).toEqual({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
      });
    });
  });

  describe('findOne', () => {
    it('should return a book when it exists', async () => {
      const book = {
        id: 'book-1',
        title: 'Clean Code',
      };

      mockPrismaService.book.findUnique.mockResolvedValue(book);

      const result = await service.findOne('book-1');

      expect(mockPrismaService.book.findUnique).toHaveBeenCalledWith({
        where: { id: 'book-1' },
        include: {
          genre: true,
          _count: {
            select: {
              reviews: true,
            },
          },
        },
      });

      expect(result).toEqual(book);
    });

    it('should throw NotFoundException when the book does not exist', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue(null);

      await expect(service.findOne('missing-book')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a book when it exists', async () => {
      const existingBook = {
        id: 'book-1',
        totalCopies: 5,
        availableCopies: 3,
      };

      const updatedBook = {
        id: 'book-1',
        title: 'Updated Title',
      };

      mockPrismaService.book.findUnique.mockResolvedValue(existingBook);
      mockPrismaService.book.update.mockResolvedValue(updatedBook);

      const result = await service.update('book-1', {
        title: 'Updated Title',
      } as any);

      expect(mockPrismaService.book.update).toHaveBeenCalled();
      expect(result).toEqual(updatedBook);
    });

    it('should throw NotFoundException when the book does not exist', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue(null);

      await expect(
        service.update('missing-book', { title: 'New Title' } as any),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when total copies are less than borrowed copies', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue({
        id: 'book-1',
        totalCopies: 5,
        availableCopies: 2,
      });

      await expect(
        service.update('book-1', { totalCopies: 2 } as any),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrismaService.book.update).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should delete an existing book', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue({
        id: 'book-1',
      });

      mockPrismaService.book.delete.mockResolvedValue({ id: 'book-1' });

      const result = await service.remove('book-1');

      expect(mockPrismaService.book.delete).toHaveBeenCalledWith({
        where: { id: 'book-1' },
      });

      expect(result).toEqual({
        message: 'Book deleted successfully',
      });
    });

    it('should throw NotFoundException when deleting a missing book', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue(null);

      await expect(service.remove('missing-book')).rejects.toThrow(
        NotFoundException,
      );

      expect(mockPrismaService.book.delete).not.toHaveBeenCalled();
    });
  });
});