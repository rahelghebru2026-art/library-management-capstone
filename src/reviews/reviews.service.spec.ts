import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { ReviewsService } from './reviews.service';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

describe('ReviewsService', () => {
  let service: ReviewsService;
  let prisma: any;

  const mockBook = {
    id: 'book-1',
    title: 'Clean Code',
    author: 'Robert C. Martin',
  };

  const mockReview = {
    id: 'review-1',
    rating: 5,
    comment: 'An excellent book.',
    userId: 'user-1',
    bookId: 'book-1',
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    prisma = {
      book: {
        findUnique: jest.fn(),
      },
      review: {
        create: jest.fn(),
        findMany: jest.fn(),
        aggregate: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // =====================================
  // CREATE REVIEW
  // =====================================

  describe('createReview', () => {
    const dto = {
      rating: 5,
      comment: 'An excellent book.',
    };

    it('should create a review when the book exists', async () => {
      const createdReview = {
        ...mockReview,
        user: { id: 'user-1', name: 'Reader One' },
        book: {
          id: 'book-1',
          title: 'Clean Code',
          author: 'Robert C. Martin',
        },
      };

      prisma.book.findUnique.mockResolvedValue(mockBook);
      prisma.review.create.mockResolvedValue(createdReview);

      const result = await service.createReview(
        'user-1',
        'book-1',
        dto as any,
      );

      expect(result).toEqual(createdReview);

      expect(prisma.book.findUnique).toHaveBeenCalledWith({
        where: { id: 'book-1' },
      });

      expect(prisma.review.create).toHaveBeenCalledWith({
        data: {
          rating: 5,
          comment: 'An excellent book.',
          userId: 'user-1',
          bookId: 'book-1',
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
          book: {
            select: {
              id: true,
              title: true,
              author: true,
            },
          },
        },
      });
    });

    it('should throw NotFoundException when the book does not exist', async () => {
      prisma.book.findUnique.mockResolvedValue(null);

      await expect(
        service.createReview('user-1', 'missing-book', dto as any),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.review.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when the user has already reviewed the book', async () => {
      prisma.book.findUnique.mockResolvedValue(mockBook);

      const duplicateError =
        new Prisma.PrismaClientKnownRequestError(
          'Unique constraint failed',
          {
            code: 'P2002',
            clientVersion: '6.19.3',
          },
        );

      prisma.review.create.mockRejectedValue(duplicateError);

      await expect(
        service.createReview('user-1', 'book-1', dto as any),
      ).rejects.toThrow(ConflictException);
    });

    it('should rethrow unexpected database errors', async () => {
      prisma.book.findUnique.mockResolvedValue(mockBook);

      const databaseError = new Error('Database connection failed');

      prisma.review.create.mockRejectedValue(databaseError);

      await expect(
        service.createReview('user-1', 'book-1', dto as any),
      ).rejects.toThrow('Database connection failed');
    });
  });

  // =====================================
  // GET BOOK REVIEWS
  // =====================================

  describe('getBookReviews', () => {
    it('should return reviews and rating statistics for a book', async () => {
      const reviews = [
        {
          ...mockReview,
          user: { id: 'user-1', name: 'Reader One' },
        },
      ];

      prisma.book.findUnique.mockResolvedValue(mockBook);
      prisma.review.findMany.mockResolvedValue(reviews);
      prisma.review.aggregate.mockResolvedValue({
        _avg: { rating: 5 },
        _count: { rating: 1 },
      });

      const result = await service.getBookReviews('book-1');

      expect(result).toEqual({
        book: mockBook,
        averageRating: 5,
        totalReviews: 1,
        reviews,
      });

      expect(prisma.review.findMany).toHaveBeenCalledWith({
        where: { bookId: 'book-1' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      expect(prisma.review.aggregate).toHaveBeenCalledWith({
        where: { bookId: 'book-1' },
        _avg: { rating: true },
        _count: { rating: true },
      });
    });

    it('should return zero average rating when a book has no reviews', async () => {
      prisma.book.findUnique.mockResolvedValue(mockBook);
      prisma.review.findMany.mockResolvedValue([]);
      prisma.review.aggregate.mockResolvedValue({
        _avg: { rating: null },
        _count: { rating: 0 },
      });

      const result = await service.getBookReviews('book-1');

      expect(result).toEqual({
        book: mockBook,
        averageRating: 0,
        totalReviews: 0,
        reviews: [],
      });
    });

    it('should throw NotFoundException when the book does not exist', async () => {
      prisma.book.findUnique.mockResolvedValue(null);

      await expect(
        service.getBookReviews('missing-book'),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.review.findMany).not.toHaveBeenCalled();
      expect(prisma.review.aggregate).not.toHaveBeenCalled();
    });
  });

  // =====================================
  // UPDATE REVIEW
  // =====================================

  describe('updateReview', () => {
    const dto = {
      rating: 4,
      comment: 'Updated review.',
    };

    it('should update a review belonging to the user', async () => {
      const updatedReview = {
        ...mockReview,
        ...dto,
      };

      prisma.review.findUnique.mockResolvedValue(mockReview);
      prisma.review.update.mockResolvedValue(updatedReview);

      const result = await service.updateReview(
        'review-1',
        'user-1',
        dto as any,
      );

      expect(result).toEqual(updatedReview);

      expect(prisma.review.update).toHaveBeenCalledWith({
        where: { id: 'review-1' },
        data: dto,
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
          book: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });
    });

    it('should throw NotFoundException when the review does not exist', async () => {
      prisma.review.findUnique.mockResolvedValue(null);

      await expect(
        service.updateReview('missing-review', 'user-1', dto as any),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.review.update).not.toHaveBeenCalled();
    });

    it('should throw ForbiddenException when another user tries to update the review', async () => {
      prisma.review.findUnique.mockResolvedValue(mockReview);

      await expect(
        service.updateReview('review-1', 'another-user', dto as any),
      ).rejects.toThrow(ForbiddenException);

      expect(prisma.review.update).not.toHaveBeenCalled();
    });
  });

  // =====================================
  // DELETE REVIEW
  // =====================================

  describe('deleteReview', () => {
    it('should delete a review belonging to the user', async () => {
      prisma.review.findUnique.mockResolvedValue(mockReview);
      prisma.review.delete.mockResolvedValue(mockReview);

      const result = await service.deleteReview('review-1', 'user-1');

      expect(result).toEqual({
        message: 'Review deleted successfully',
      });

      expect(prisma.review.delete).toHaveBeenCalledWith({
        where: { id: 'review-1' },
      });
    });

    it('should throw NotFoundException when the review does not exist', async () => {
      prisma.review.findUnique.mockResolvedValue(null);

      await expect(
        service.deleteReview('missing-review', 'user-1'),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.review.delete).not.toHaveBeenCalled();
    });

    it('should throw ForbiddenException when another user tries to delete the review', async () => {
      prisma.review.findUnique.mockResolvedValue(mockReview);

      await expect(
        service.deleteReview('review-1', 'another-user'),
      ).rejects.toThrow(ForbiddenException);

      expect(prisma.review.delete).not.toHaveBeenCalled();
    });
  });
});