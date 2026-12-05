import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Request,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { BorrowRequestsService } from './borrow-requests.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { Role } from '@prisma/client';

@Controller('borrow-requests')
@UseGuards(JwtAuthGuard)
export class BorrowRequestsController {
  constructor(
    private borrowRequestsService: BorrowRequestsService,
  ) {}

  // Patron creates a request
  @Post(':bookId')
  createRequest(
    @Request() req: { user: { id: string } },
    @Param('bookId', ParseUUIDPipe) bookId: string,
  ) {
    return this.borrowRequestsService.createRequest(
      req.user.id,
      bookId,
    );
  }

  // Patron views their own requests
  @Get('my')
  getMyRequests(
    @Request() req: { user: { id: string } },
  ) {
    return this.borrowRequestsService.getMyRequests(
      req.user.id,
    );
  }

  // Librarian views all requests
  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  getAllRequests() {
    return this.borrowRequestsService.getAllRequests();
  }

  // Librarian approves a request
  @Patch(':requestId/approve')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  approveRequest(
    @Param('requestId', ParseUUIDPipe) requestId: string,
  ) {
    return this.borrowRequestsService.approveRequest(requestId);
  }

  // Librarian rejects a request
  @Patch(':requestId/reject')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  rejectRequest(
    @Param('requestId', ParseUUIDPipe) requestId: string,
  ) {
    return this.borrowRequestsService.rejectRequest(requestId);
  }

  // Librarian marks the book as borrowed
  @Patch(':requestId/borrow')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  markAsBorrowed(
    @Param('requestId', ParseUUIDPipe) requestId: string,
  ) {
    return this.borrowRequestsService.markAsBorrowed(requestId);
  }

  // Librarian records the return
  @Patch(':requestId/return')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  returnBook(
    @Param('requestId', ParseUUIDPipe) requestId: string,
  ) {
    return this.borrowRequestsService.returnBook(requestId);
  }
}