import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { SpaceBookingsService } from './space-bookings.service';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus, Prisma } from '@prisma/client';

describe('SpaceBookingsService', () => {
  let service: SpaceBookingsService;
  let prisma: any;

  const mockSpace = {
    id: 'space-1',
    name: 'Study Room A',
    isActive: true,
  };

  const mockBooking = {
    id: 'booking-1',
    userId: 'user-1',
    spaceId: 'space-1',
    startTime: new Date('2030-01-01T10:00:00Z'),
    endTime: new Date('2030-01-01T11:00:00Z'),
    status: BookingStatus.PENDING,
  };

  const mockTransaction = {
    booking: {
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    prisma = {
      librarySpace: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      booking: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpaceBookingsService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<SpaceBookingsService>(SpaceBookingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // =====================================
  // LIBRARY SPACE MANAGEMENT
  // =====================================

  describe('getSpaces', () => {
    it('should return active library spaces ordered by name', async () => {
      const spaces = [mockSpace];

      prisma.librarySpace.findMany.mockResolvedValue(spaces);

      const result = await service.getSpaces();

      expect(result).toEqual(spaces);
      expect(prisma.librarySpace.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      });
    });

    it('should return an empty array when no active spaces exist', async () => {
      prisma.librarySpace.findMany.mockResolvedValue([]);

      const result = await service.getSpaces();

      expect(result).toEqual([]);
    });
  });

  describe('createSpace', () => {
    it('should create a library space', async () => {
      const dto = {
        name: 'Study Room A',
        description: 'A quiet study room',
      };

      prisma.librarySpace.create.mockResolvedValue(mockSpace);

      const result = await service.createSpace(dto as any);

      expect(result).toEqual(mockSpace);
      expect(prisma.librarySpace.create).toHaveBeenCalledWith({
        data: dto,
      });
    });
  });

  describe('updateSpace', () => {
    it('should update an existing library space', async () => {
      const dto = { name: 'Updated Study Room' };
      const updatedSpace = { ...mockSpace, ...dto };

      prisma.librarySpace.findUnique.mockResolvedValue(mockSpace);
      prisma.librarySpace.update.mockResolvedValue(updatedSpace);

      const result = await service.updateSpace('space-1', dto as any);

      expect(result).toEqual(updatedSpace);
      expect(prisma.librarySpace.update).toHaveBeenCalledWith({
        where: { id: 'space-1' },
        data: dto,
      });
    });

    it('should throw NotFoundException when the space does not exist', async () => {
      prisma.librarySpace.findUnique.mockResolvedValue(null);

      await expect(
        service.updateSpace('missing-space', {} as any),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.librarySpace.update).not.toHaveBeenCalled();
    });
  });

  // =====================================
  // BOOKING CREATION
  // =====================================

  describe('createBooking', () => {
    const futureStart = new Date(Date.now() + 60 * 60 * 1000);
    const futureEnd = new Date(Date.now() + 2 * 60 * 60 * 1000);

    const dto = {
      startTime: futureStart.toISOString(),
      endTime: futureEnd.toISOString(),
    };

    it('should create a booking when the space is available', async () => {
      const createdBooking = {
        ...mockBooking,
        startTime: futureStart,
        endTime: futureEnd,
        space: mockSpace,
      };

      prisma.librarySpace.findUnique.mockResolvedValue(mockSpace);

      mockTransaction.booking.findFirst.mockResolvedValue(null);
      mockTransaction.booking.create.mockResolvedValue(createdBooking);

      prisma.$transaction.mockImplementation(async (callback: any) => {
        return callback(mockTransaction);
      });

      const result = await service.createBooking(
        'user-1',
        'space-1',
        dto as any,
      );

      expect(result).toEqual(createdBooking);

      expect(prisma.librarySpace.findUnique).toHaveBeenCalledWith({
        where: { id: 'space-1' },
      });

      expect(mockTransaction.booking.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          spaceId: 'space-1',
          startTime: futureStart,
          endTime: futureEnd,
          status: BookingStatus.PENDING,
        },
        include: { space: true },
      });
    });

    it('should use a Serializable transaction when creating a booking', async () => {
      prisma.librarySpace.findUnique.mockResolvedValue(mockSpace);
      mockTransaction.booking.findFirst.mockResolvedValue(null);
      mockTransaction.booking.create.mockResolvedValue(mockBooking);

      prisma.$transaction.mockImplementation(async (callback: any) => {
        return callback(mockTransaction);
      });

      await service.createBooking('user-1', 'space-1', dto as any);

      expect(prisma.$transaction).toHaveBeenCalledWith(
        expect.any(Function),
        {
          isolationLevel:
            Prisma.TransactionIsolationLevel.Serializable,
        },
      );
    });

    it('should throw BadRequestException when the end time is before the start time', async () => {
      const invalidDto = {
        startTime: futureEnd.toISOString(),
        endTime: futureStart.toISOString(),
      };

      await expect(
        service.createBooking('user-1', 'space-1', invalidDto as any),
      ).rejects.toThrow(BadRequestException);

      expect(prisma.librarySpace.findUnique).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when the end time equals the start time', async () => {
      const sameTimeDto = {
        startTime: futureStart.toISOString(),
        endTime: futureStart.toISOString(),
      };

      await expect(
        service.createBooking('user-1', 'space-1', sameTimeDto as any),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException when the booking starts in the past', async () => {
      const pastDto = {
        startTime: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      };

      await expect(
        service.createBooking('user-1', 'space-1', pastDto as any),
      ).rejects.toThrow(BadRequestException);

      expect(prisma.librarySpace.findUnique).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when the space does not exist', async () => {
      prisma.librarySpace.findUnique.mockResolvedValue(null);

      await expect(
        service.createBooking('user-1', 'missing-space', dto as any),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when the space is inactive', async () => {
      prisma.librarySpace.findUnique.mockResolvedValue({
        ...mockSpace,
        isActive: false,
      });

      await expect(
        service.createBooking('user-1', 'space-1', dto as any),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when another active booking overlaps', async () => {
      prisma.librarySpace.findUnique.mockResolvedValue(mockSpace);
      mockTransaction.booking.findFirst.mockResolvedValue(mockBooking);

      prisma.$transaction.mockImplementation(async (callback: any) => {
        return callback(mockTransaction);
      });

      await expect(
        service.createBooking('user-1', 'space-1', dto as any),
      ).rejects.toThrow(ConflictException);

      expect(mockTransaction.booking.create).not.toHaveBeenCalled();
    });
  });

  // =====================================
  // VIEW BOOKINGS
  // =====================================

  describe('getMyBookings', () => {
    it('should return bookings belonging to the specified user', async () => {
      const bookings = [mockBooking];

      prisma.booking.findMany.mockResolvedValue(bookings);

      const result = await service.getMyBookings('user-1');

      expect(result).toEqual(bookings);
      expect(prisma.booking.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        include: { space: true },
        orderBy: { startTime: 'desc' },
      });
    });

    it('should return an empty array when the user has no bookings', async () => {
      prisma.booking.findMany.mockResolvedValue([]);

      const result = await service.getMyBookings('user-1');

      expect(result).toEqual([]);
    });
  });

  describe('getAllBookings', () => {
    it('should return all bookings with user and space information', async () => {
      const bookings = [mockBooking];

      prisma.booking.findMany.mockResolvedValue(bookings);

      const result = await service.getAllBookings();

      expect(result).toEqual(bookings);
      expect(prisma.booking.findMany).toHaveBeenCalledWith({
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          space: true,
        },
        orderBy: { startTime: 'desc' },
      });
    });
  });

  // =====================================
  // CONFIRM BOOKING
  // =====================================

  describe('confirmBooking', () => {
    it('should confirm a pending booking', async () => {
      const confirmedBooking = {
        ...mockBooking,
        status: BookingStatus.CONFIRMED,
      };

      prisma.booking.findUnique.mockResolvedValue(mockBooking);
      prisma.booking.update.mockResolvedValue(confirmedBooking);

      const result = await service.confirmBooking('booking-1');

      expect(result).toEqual(confirmedBooking);
      expect(prisma.booking.update).toHaveBeenCalledWith({
        where: { id: 'booking-1' },
        data: { status: BookingStatus.CONFIRMED },
        include: { space: true },
      });
    });

    it('should throw NotFoundException when the booking does not exist', async () => {
      prisma.booking.findUnique.mockResolvedValue(null);

      await expect(
        service.confirmBooking('missing-booking'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when the booking is not pending', async () => {
      prisma.booking.findUnique.mockResolvedValue({
        ...mockBooking,
        status: BookingStatus.CONFIRMED,
      });

      await expect(
        service.confirmBooking('booking-1'),
      ).rejects.toThrow(BadRequestException);

      expect(prisma.booking.update).not.toHaveBeenCalled();
    });
  });

  // =====================================
  // PATRON CANCELS OWN BOOKING
  // =====================================

  describe('cancelMyBooking', () => {
    it('should allow a patron to cancel their own pending booking', async () => {
      const cancelledBooking = {
        ...mockBooking,
        status: BookingStatus.CANCELLED,
      };

      prisma.booking.findFirst.mockResolvedValue(mockBooking);
      prisma.booking.update.mockResolvedValue(cancelledBooking);

      const result = await service.cancelMyBooking(
        'booking-1',
        'user-1',
      );

      expect(result).toEqual(cancelledBooking);

      expect(prisma.booking.findFirst).toHaveBeenCalledWith({
        where: {
          id: 'booking-1',
          userId: 'user-1',
        },
      });

      expect(prisma.booking.update).toHaveBeenCalledWith({
        where: { id: 'booking-1' },
        data: { status: BookingStatus.CANCELLED },
      });
    });

    it('should throw NotFoundException when the booking does not belong to the user', async () => {
      prisma.booking.findFirst.mockResolvedValue(null);

      await expect(
        service.cancelMyBooking('booking-1', 'another-user'),
      ).rejects.toThrow(NotFoundException);

      expect(prisma.booking.update).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException when the booking cannot be cancelled', async () => {
      prisma.booking.findFirst.mockResolvedValue({
        ...mockBooking,
        status: BookingStatus.CANCELLED,
      });

      await expect(
        service.cancelMyBooking('booking-1', 'user-1'),
      ).rejects.toThrow(BadRequestException);

      expect(prisma.booking.update).not.toHaveBeenCalled();
    });
  });

  // =====================================
  // LIBRARIAN CANCELS BOOKING
  // =====================================

  describe('cancelBooking', () => {
    it('should allow a librarian to cancel a pending booking', async () => {
      const cancelledBooking = {
        ...mockBooking,
        status: BookingStatus.CANCELLED,
      };

      prisma.booking.findUnique.mockResolvedValue(mockBooking);
      prisma.booking.update.mockResolvedValue(cancelledBooking);

      const result = await service.cancelBooking('booking-1');

      expect(result).toEqual(cancelledBooking);
      expect(prisma.booking.update).toHaveBeenCalledWith({
        where: { id: 'booking-1' },
        data: { status: BookingStatus.CANCELLED },
      });
    });

    it('should throw NotFoundException when the booking does not exist', async () => {
      prisma.booking.findUnique.mockResolvedValue(null);

      await expect(
        service.cancelBooking('missing-booking'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when the booking cannot be cancelled', async () => {
      prisma.booking.findUnique.mockResolvedValue({
        ...mockBooking,
        status: BookingStatus.CANCELLED,
      });

      await expect(
        service.cancelBooking('booking-1'),
      ).rejects.toThrow(BadRequestException);

      expect(prisma.booking.update).not.toHaveBeenCalled();
    });
  });
});