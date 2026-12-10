import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { ReadingListService } from './reading-list.service';
import { PrismaService } from '../prisma/prisma.service';

describe('ReadingListService', () => {
  let service: ReadingListService;

  const mockPrismaService = {
    book: {
      findUnique: jest.fn(),
    },
    readingList: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReadingListService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<ReadingListService>(ReadingListService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('addBook', () => {
    it('should add a book to the reading list', async () => {
      const book = {
        id: 'book-1',
        title: 'Clean Code',
      };

      const readingListItem = {
        id: 'reading-1',
        userId: 'user-1',
        bookId: 'book-1',
        book,
      };

      mockPrismaService.book.findUnique.mockResolvedValue(book);
      mockPrismaService.readingList.create.mockResolvedValue(
        readingListItem,
      );

      const result = await service.addBook('user-1', 'book-1');

      expect(mockPrismaService.book.findUnique).toHaveBeenCalledWith({
        where: { id: 'book-1' },
      });

      expect(mockPrismaService.readingList.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          bookId: 'book-1',
        },
        include: {
          book: {
            include: {
              genre: true,
            },
          },
        },
      });

      expect(result).toEqual(readingListItem);
    });

    it('should throw NotFoundException when the book does not exist', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue(null);

      await expect(
        service.addBook('user-1', 'missing-book'),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrismaService.readingList.create).not.toHaveBeenCalled();
    });
  });

  describe('getMyReadingList', () => {
    it('should return the reading list belonging to the user', async () => {
      const readingList = [
        {
          id: 'reading-1',
          userId: 'user-1',
          bookId: 'book-1',
        },
      ];

      mockPrismaService.readingList.findMany.mockResolvedValue(
        readingList,
      );

      const result = await service.getMyReadingList('user-1');

      expect(mockPrismaService.readingList.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user-1',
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

      expect(result).toEqual(readingList);
    });

    it('should return an empty array when the user has no saved books', async () => {
      mockPrismaService.readingList.findMany.mockResolvedValue([]);

      const result = await service.getMyReadingList('user-1');

      expect(result).toEqual([]);
    });
  });

  describe('removeBook', () => {
    it('should remove a book from the user reading list', async () => {
      mockPrismaService.readingList.findUnique.mockResolvedValue({
        userId: 'user-1',
        bookId: 'book-1',
      });

      mockPrismaService.readingList.delete.mockResolvedValue({
        userId: 'user-1',
        bookId: 'book-1',
      });

      const result = await service.removeBook('user-1', 'book-1');

      expect(mockPrismaService.readingList.findUnique).toHaveBeenCalledWith({
        where: {
          userId_bookId: {
            userId: 'user-1',
            bookId: 'book-1',
          },
        },
      });

      expect(mockPrismaService.readingList.delete).toHaveBeenCalledWith({
        where: {
          userId_bookId: {
            userId: 'user-1',
            bookId: 'book-1',
          },
        },
      });

      expect(result).toEqual({
        message: 'Book removed from your reading list successfully',
      });
    });

    it('should throw NotFoundException when the book is not in the reading list', async () => {
      mockPrismaService.readingList.findUnique.mockResolvedValue(null);

      await expect(
        service.removeBook('user-1', 'book-1'),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrismaService.readingList.delete).not.toHaveBeenCalled();
    });
  });
});