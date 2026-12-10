import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { BorrowRequestsService } from './borrow-requests.service';
import { PrismaService } from '../prisma/prisma.service';
import { BorrowStatus } from '@prisma/client';

describe('BorrowRequestsService', () => {
  let service: BorrowRequestsService;

  const mockPrismaService = {
    book: {
      findUnique: jest.fn(),
    },
    borrowRequest: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BorrowRequestsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BorrowRequestsService>(BorrowRequestsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createRequest', () => {
    it('should create a borrowing request when the book is available', async () => {
      const book = {
        id: 'book-1',
        title: 'Clean Code',
        availableCopies: 3,
      };

      const request = {
        id: 'request-1',
        userId: 'user-1',
        bookId: 'book-1',
        status: BorrowStatus.PENDING,
      };

      mockPrismaService.book.findUnique.mockResolvedValue(book);
      mockPrismaService.borrowRequest.findFirst.mockResolvedValue(null);
      mockPrismaService.borrowRequest.create.mockResolvedValue(request);

      const result = await service.createRequest('user-1', 'book-1');

      expect(mockPrismaService.book.findUnique).toHaveBeenCalledWith({
        where: { id: 'book-1' },
      });

      expect(mockPrismaService.borrowRequest.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          bookId: 'book-1',
        },
        include: {
          book: true,
        },
      });

      expect(result).toEqual(request);
    });

    it('should throw NotFoundException when the book does not exist', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue(null);

      await expect(
        service.createRequest('user-1', 'missing-book'),
      ).rejects.toThrow(NotFoundException);

      expect(mockPrismaService.borrowRequest.create).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when no copies are available', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue({
        id: 'book-1',
        availableCopies: 0,
      });

      await expect(
        service.createRequest('user-1', 'book-1'),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrismaService.borrowRequest.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when an active request already exists', async () => {
      mockPrismaService.book.findUnique.mockResolvedValue({
        id: 'book-1',
        availableCopies: 2,
      });

      mockPrismaService.borrowRequest.findFirst.mockResolvedValue({
        id: 'request-1',
        status: BorrowStatus.PENDING,
      });

      await expect(
        service.createRequest('user-1', 'book-1'),
      ).rejects.toThrow(ConflictException);

      expect(mockPrismaService.borrowRequest.create).not.toHaveBeenCalled();
    });
  });

  describe('getMyRequests', () => {
    it("should return the user's requests", async () => {
      const requests = [
        {
          id: 'request-1',
          userId: 'user-1',
          status: BorrowStatus.PENDING,
          dueDate: null,
        },
      ];

      mockPrismaService.borrowRequest.findMany.mockResolvedValue(requests);

      const result = await service.getMyRequests('user-1');

      expect(mockPrismaService.borrowRequest.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        include: { book: true },
        orderBy: { createdAt: 'desc' },
      });

      expect(result).toHaveLength(1);
      expect(result[0].isOverdue).toBe(false);
    });

    it('should identify an overdue borrowed book', async () => {
      const requests = [
        {
          id: 'request-1',
          status: BorrowStatus.BORROWED,
          dueDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      ];

      mockPrismaService.borrowRequest.findMany.mockResolvedValue(requests);

      const result = await service.getMyRequests('user-1');

      expect(result[0].isOverdue).toBe(true);
    });

    it('should return an empty array when the user has no requests', async () => {
      mockPrismaService.borrowRequest.findMany.mockResolvedValue([]);

      const result = await service.getMyRequests('user-1');

      expect(result).toEqual([]);
    });
  });

  describe('getAllRequests', () => {
    it('should return all borrowing requests', async () => {
      const requests = [
        { id: 'request-1', status: BorrowStatus.PENDING },
        { id: 'request-2', status: BorrowStatus.APPROVED },
      ];

      mockPrismaService.borrowRequest.findMany.mockResolvedValue(requests);

      const result = await service.getAllRequests();

      expect(mockPrismaService.borrowRequest.findMany).toHaveBeenCalledWith({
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

      expect(result).toEqual(requests);
    });
  });

  describe('approveRequest', () => {
    it('should approve a pending request and reserve one book copy', async () => {
      const request = {
        id: 'request-1',
        bookId: 'book-1',
        status: BorrowStatus.PENDING,
      };

      const approvedRequest = {
        ...request,
        status: BorrowStatus.APPROVED,
        dueDate: new Date(),
      };

      const tx = {
        borrowRequest: {
          findUnique: jest.fn().mockResolvedValue(request),
          update: jest.fn().mockResolvedValue(approvedRequest),
        },
        book: {
          updateMany: jest.fn().mockResolvedValue({ count: 1 }),
        },
      };

      mockPrismaService.$transaction.mockImplementation(
        async (callback) => callback(tx),
      );

      const result = await service.approveRequest('request-1');

      expect(tx.book.updateMany).toHaveBeenCalledWith({
        where: {
          id: 'book-1',
          availableCopies: { gt: 0 },
        },
        data: {
          availableCopies: { decrement: 1 },
        },
      });

      expect(tx.borrowRequest.update).toHaveBeenCalled();

      expect(result).toEqual(approvedRequest);

      const updateCall = tx.borrowRequest.update.mock.calls[0][0];

      expect(updateCall.data.status).toBe(BorrowStatus.APPROVED);

      const expectedDueDate = new Date();
      expectedDueDate.setDate(expectedDueDate.getDate() + 14);

      const actualDueDate = updateCall.data.dueDate;

      expect(actualDueDate).toBeInstanceOf(Date);
      expect(
        Math.abs(actualDueDate.getTime() - expectedDueDate.getTime()),
      ).toBeLessThan(5000);
    });

    it('should throw NotFoundException when the request does not exist', async () => {
      const tx = {
        borrowRequest: {
          findUnique: jest.fn().mockResolvedValue(null),
          update: jest.fn(),
        },
        book: {
          updateMany: jest.fn(),
        },
      };

      mockPrismaService.$transaction.mockImplementation(
        async (callback) => callback(tx),
      );

      await expect(
        service.approveRequest('missing-request'),
      ).rejects.toThrow(NotFoundException);

      expect(tx.book.updateMany).not.toHaveBeenCalled();
    });

    it('should reject approval when the request is not pending', async () => {
      const tx = {
        borrowRequest: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'request-1',
            status: BorrowStatus.APPROVED,
          }),
          update: jest.fn(),
        },
        book: {
          updateMany: jest.fn(),
        },
      };

      mockPrismaService.$transaction.mockImplementation(
        async (callback) => callback(tx),
      );

      await expect(
        service.approveRequest('request-1'),
      ).rejects.toThrow(BadRequestException);

      expect(tx.book.updateMany).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when no available copies remain', async () => {
      const tx = {
        borrowRequest: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'request-1',
            bookId: 'book-1',
            status: BorrowStatus.PENDING,
          }),
          update: jest.fn(),
        },
        book: {
          updateMany: jest.fn().mockResolvedValue({ count: 0 }),
        },
      };

      mockPrismaService.$transaction.mockImplementation(
        async (callback) => callback(tx),
      );

      await expect(
        service.approveRequest('request-1'),
      ).rejects.toThrow(ConflictException);

      expect(tx.borrowRequest.update).not.toHaveBeenCalled();
    });
  });

  describe('rejectRequest', () => {
    it('should reject a pending request', async () => {
      mockPrismaService.borrowRequest.findUnique.mockResolvedValue({
        id: 'request-1',
        status: BorrowStatus.PENDING,
      });

      const rejectedRequest = {
        id: 'request-1',
        status: BorrowStatus.REJECTED,
      };

      mockPrismaService.borrowRequest.update.mockResolvedValue(
        rejectedRequest,
      );

      const result = await service.rejectRequest('request-1');

      expect(mockPrismaService.borrowRequest.update).toHaveBeenCalledWith({
        where: { id: 'request-1' },
        data: { status: BorrowStatus.REJECTED },
      });

      expect(result).toEqual(rejectedRequest);
    });

    it('should throw NotFoundException when the request does not exist', async () => {
      mockPrismaService.borrowRequest.findUnique.mockResolvedValue(null);

      await expect(
        service.rejectRequest('missing-request'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when the request is not pending', async () => {
      mockPrismaService.borrowRequest.findUnique.mockResolvedValue({
        id: 'request-1',
        status: BorrowStatus.APPROVED,
      });

      await expect(
        service.rejectRequest('request-1'),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrismaService.borrowRequest.update).not.toHaveBeenCalled();
    });
  });

  describe('markAsBorrowed', () => {
    it('should mark an approved request as borrowed', async () => {
      mockPrismaService.borrowRequest.findUnique.mockResolvedValue({
        id: 'request-1',
        status: BorrowStatus.APPROVED,
      });

      const borrowedRequest = {
        id: 'request-1',
        status: BorrowStatus.BORROWED,
      };

      mockPrismaService.borrowRequest.update.mockResolvedValue(
        borrowedRequest,
      );

      const result = await service.markAsBorrowed('request-1');

      expect(mockPrismaService.borrowRequest.update).toHaveBeenCalledWith({
        where: { id: 'request-1' },
        data: { status: BorrowStatus.BORROWED },
      });

      expect(result).toEqual(borrowedRequest);
    });

    it('should throw NotFoundException when the request does not exist', async () => {
      mockPrismaService.borrowRequest.findUnique.mockResolvedValue(null);

      await expect(
        service.markAsBorrowed('missing-request'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when the request is not approved', async () => {
      mockPrismaService.borrowRequest.findUnique.mockResolvedValue({
        id: 'request-1',
        status: BorrowStatus.PENDING,
      });

      await expect(
        service.markAsBorrowed('request-1'),
      ).rejects.toThrow(BadRequestException);

      expect(mockPrismaService.borrowRequest.update).not.toHaveBeenCalled();
    });
  });

  describe('returnBook', () => {
    it('should return a borrowed book and restore one available copy', async () => {
      const request = {
        id: 'request-1',
        bookId: 'book-1',
        status: BorrowStatus.BORROWED,
      };

      const returnedRequest = {
        ...request,
        status: BorrowStatus.RETURNED,
      };

      const tx = {
        borrowRequest: {
          findUnique: jest.fn().mockResolvedValue(request),
          update: jest.fn().mockResolvedValue(returnedRequest),
        },
        book: {
          update: jest.fn().mockResolvedValue({
            id: 'book-1',
            availableCopies: 3,
          }),
        },
      };

      mockPrismaService.$transaction.mockImplementation(
        async (callback) => callback(tx),
      );

      const result = await service.returnBook('request-1');

      expect(tx.book.update).toHaveBeenCalledWith({
        where: { id: 'book-1' },
        data: {
          availableCopies: { increment: 1 },
        },
      });

      expect(tx.borrowRequest.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'request-1' },
          data: expect.objectContaining({
            status: BorrowStatus.RETURNED,
            returnDate: expect.any(Date),
          }),
        }),
      );

      expect(result).toEqual(returnedRequest);
    });

    it('should throw NotFoundException when the request does not exist', async () => {
      const tx = {
        borrowRequest: {
          findUnique: jest.fn().mockResolvedValue(null),
          update: jest.fn(),
        },
        book: {
          update: jest.fn(),
        },
      };

      mockPrismaService.$transaction.mockImplementation(
        async (callback) => callback(tx),
      );

      await expect(
        service.returnBook('missing-request'),
      ).rejects.toThrow(NotFoundException);

      expect(tx.book.update).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when the book cannot be returned', async () => {
      const tx = {
        borrowRequest: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'request-1',
            bookId: 'book-1',
            status: BorrowStatus.PENDING,
          }),
          update: jest.fn(),
        },
        book: {
          update: jest.fn(),
        },
      };

      mockPrismaService.$transaction.mockImplementation(
        async (callback) => callback(tx),
      );

      await expect(
        service.returnBook('request-1'),
      ).rejects.toThrow(BadRequestException);

      expect(tx.book.update).not.toHaveBeenCalled();
    });
  });
});