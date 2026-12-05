import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus, Prisma } from '@prisma/client';

import { CreateSpaceDto } from './dto/create-space.dto';
import { UpdateSpaceDto } from './dto/update-space.dto';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class SpaceBookingsService {
  constructor(private prisma: PrismaService) {}

  // =====================================
  // LIBRARY SPACE MANAGEMENT
  // =====================================

  // 1. View active library spaces
  async getSpaces() {
    return this.prisma.librarySpace.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  // 2. Librarian creates a space
  async createSpace(dto: CreateSpaceDto) {
    return this.prisma.librarySpace.create({
      data: dto,
    });
  }

  // 3. Librarian updates a space
  async updateSpace(id: string, dto: UpdateSpaceDto) {
    const space = await this.prisma.librarySpace.findUnique({
      where: { id },
    });

    if (!space) {
      throw new NotFoundException('Library space not found');
    }

    return this.prisma.librarySpace.update({
      where: { id },
      data: dto,
    });
  }

  // =====================================
  // BOOKING MANAGEMENT
  // =====================================

  // 4. Patron creates a booking
  async createBooking(
    userId: string,
    spaceId: string,
    dto: CreateBookingDto,
  ) {
    const startTime = new Date(dto.startTime);
    const endTime = new Date(dto.endTime);

    if (endTime <= startTime) {
      throw new BadRequestException(
        'End time must be later than start time',
      );
    }

    if (startTime <= new Date()) {
      throw new BadRequestException(
        'Booking must start in the future',
      );
    }

    const space = await this.prisma.librarySpace.findUnique({
      where: { id: spaceId },
    });

    if (!space || !space.isActive) {
      throw new NotFoundException(
        'Library space not found or unavailable',
      );
    }

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          // Find overlapping active bookings.
          const conflictingBooking =
            await tx.booking.findFirst({
              where: {
                spaceId,
                status: {
                  in: [
                    BookingStatus.PENDING,
                    BookingStatus.CONFIRMED,
                  ],
                },
                startTime: {
                  lt: endTime,
                },
                endTime: {
                  gt: startTime,
                },
              },
            });

          if (conflictingBooking) {
            throw new ConflictException(
              'This space is already booked during the selected time',
            );
          }

          return tx.booking.create({
            data: {
              userId,
              spaceId,
              startTime,
              endTime,
              status: BookingStatus.PENDING,
            },
            include: {
              space: true,
            },
          });
        },
        {
          isolationLevel:
            Prisma.TransactionIsolationLevel.Serializable,
        },
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2034'
      ) {
        throw new ConflictException(
          'Another booking was made at the same time. Please try again.',
        );
      }

      throw error;
    }
  }

  // 5. Patron views their own bookings
  async getMyBookings(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: {
        space: true,
      },
      orderBy: {
        startTime: 'desc',
      },
    });
  }

  // 6. Librarian views all bookings
  async getAllBookings() {
    return this.prisma.booking.findMany({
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
      orderBy: {
        startTime: 'desc',
      },
    });
  }

  // 7. Librarian confirms a booking
  async confirmBooking(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException(
        'Only pending bookings can be confirmed',
      );
    }

    return this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CONFIRMED,
      },
      include: {
        space: true,
      },
    });
  }

  // 8. Patron cancels their own booking
  async cancelMyBooking(id: string, userId: string) {
    const booking = await this.prisma.booking.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (
      booking.status !== BookingStatus.PENDING &&
      booking.status !== BookingStatus.CONFIRMED
    ) {
      throw new BadRequestException(
        'This booking cannot be cancelled',
      );
    }

    return this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
      },
    });
  }

  // 9. Librarian cancels a booking
  async cancelBooking(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (
      booking.status !== BookingStatus.PENDING &&
      booking.status !== BookingStatus.CONFIRMED
    ) {
      throw new BadRequestException(
        'This booking cannot be cancelled',
      );
    }

    return this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
      },
    });
  }
}