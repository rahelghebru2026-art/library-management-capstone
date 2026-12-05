import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Request,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { SpaceBookingsService } from './space-bookings.service';

import { CreateBookingDto } from './dto/create-booking.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { Role } from '@prisma/client';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(
    private spaceBookingsService: SpaceBookingsService,
  ) {}

  // Patron creates a booking
  @Post(':spaceId')
  createBooking(
    @Request() req: { user: { id: string } },
    @Param('spaceId', ParseUUIDPipe) spaceId: string,
    @Body() dto: CreateBookingDto,
  ) {
    return this.spaceBookingsService.createBooking(
      req.user.id,
      spaceId,
      dto,
    );
  }

  // Patron views their own bookings
  @Get('my')
  getMyBookings(
    @Request() req: { user: { id: string } },
  ) {
    return this.spaceBookingsService.getMyBookings(
      req.user.id,
    );
  }

  // Librarian views all bookings
  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  getAllBookings() {
    return this.spaceBookingsService.getAllBookings();
  }

  // Librarian confirms a booking
  @Patch(':id/confirm')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  confirmBooking(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.spaceBookingsService.confirmBooking(id);
  }

  // Patron cancels their own booking
  @Patch(':id/cancel')
  cancelMyBooking(
    @Request() req: { user: { id: string } },
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.spaceBookingsService.cancelMyBooking(
      id,
      req.user.id,
    );
  }

  // Librarian cancels any booking
  @Patch(':id/admin-cancel')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  cancelBooking(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.spaceBookingsService.cancelBooking(id);
  }
}