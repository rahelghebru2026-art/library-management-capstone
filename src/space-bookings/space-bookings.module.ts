import { Module } from '@nestjs/common';

import { SpaceBookingsService } from './space-bookings.service';
import { SpacesController } from './spaces.controller';
import { BookingsController } from './bookings.controller';

@Module({
  controllers: [
    SpacesController,
    BookingsController,
  ],
  providers: [
    SpaceBookingsService,
  ],
})
export class SpaceBookingsModule {}