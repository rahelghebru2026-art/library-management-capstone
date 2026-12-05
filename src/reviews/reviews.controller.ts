import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Request,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  // Public: View reviews for a book
  @Get(':bookId')
  getBookReviews(
    @Param('bookId', ParseUUIDPipe) bookId: string,
  ) {
    return this.reviewsService.getBookReviews(bookId);
  }

  // Protected: Submit a review
  @Post(':bookId')
  @UseGuards(JwtAuthGuard)
  createReview(
    @Request() req: { user: { id: string } },
    @Param('bookId', ParseUUIDPipe) bookId: string,
    @Body() dto: CreateReviewDto,
  ) {
    return this.reviewsService.createReview(
      req.user.id,
      bookId,
      dto,
    );
  }

  // Protected: Update your own review
  @Patch(':reviewId')
  @UseGuards(JwtAuthGuard)
  updateReview(
    @Request() req: { user: { id: string } },
    @Param('reviewId', ParseUUIDPipe) reviewId: string,
    @Body() dto: UpdateReviewDto,
  ) {
    return this.reviewsService.updateReview(
      reviewId,
      req.user.id,
      dto,
    );
  }

  // Protected: Delete your own review
  @Delete(':reviewId')
  @UseGuards(JwtAuthGuard)
  deleteReview(
    @Request() req: { user: { id: string } },
    @Param('reviewId', ParseUUIDPipe) reviewId: string,
  ) {
    return this.reviewsService.deleteReview(
      reviewId,
      req.user.id,
    );
  }
}