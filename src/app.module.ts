import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller';
import { AppService } from './app.service';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { GenresModule } from './genres/genres.module';
import { BooksModule } from './books/books.module';
import { ReadingListModule } from './reading-list/reading-list.module';
import { BorrowRequestsModule } from './borrow-requests/borrow-requests.module';
import { SpaceBookingsModule } from './space-bookings/space-bookings.module';
import { ReviewsModule } from './reviews/reviews.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    PrismaModule,
    AuthModule,
    GenresModule,
    BooksModule,
    ReadingListModule,
    BorrowRequestsModule,
    SpaceBookingsModule,
    ReviewsModule,
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}