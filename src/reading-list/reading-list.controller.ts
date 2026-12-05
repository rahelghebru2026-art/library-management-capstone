import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseGuards,
  ParseUUIDPipe,
  Request,
} from '@nestjs/common';

import { ReadingListService } from './reading-list.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('reading-list')
@UseGuards(JwtAuthGuard)
export class ReadingListController {
  constructor(
    private readingListService: ReadingListService,
  ) {}

  // ADD BOOK TO READING LIST
  @Post(':bookId')
  addBook(
    @Request() req: { user: { id: string } },
    @Param('bookId', ParseUUIDPipe) bookId: string,
  ) {
    return this.readingListService.addBook(
      req.user.id,
      bookId,
    );
  }

  // GET MY READING LIST
  @Get()
  getMyReadingList(
    @Request() req: { user: { id: string } },
  ) {
    return this.readingListService.getMyReadingList(
      req.user.id,
    );
  }

  // REMOVE BOOK FROM READING LIST
  @Delete(':bookId')
  removeBook(
    @Request() req: { user: { id: string } },
    @Param('bookId', ParseUUIDPipe) bookId: string,
  ) {
    return this.readingListService.removeBook(
      req.user.id,
      bookId,
    );
  }
}