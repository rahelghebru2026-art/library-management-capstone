import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { SpaceBookingsService } from './space-bookings.service';

import { CreateSpaceDto } from './dto/create-space.dto';
import { UpdateSpaceDto } from './dto/update-space.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { Role } from '@prisma/client';

@Controller('spaces')
export class SpacesController {
  constructor(
    private spaceBookingsService: SpaceBookingsService,
  ) {}

  // Public: view active spaces
  @Get()
  getSpaces() {
    return this.spaceBookingsService.getSpaces();
  }

  // Librarian: create a space
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  createSpace(@Body() dto: CreateSpaceDto) {
    return this.spaceBookingsService.createSpace(dto);
  }

  // Librarian: update a space
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.LIBRARIAN)
  updateSpace(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSpaceDto,
  ) {
    return this.spaceBookingsService.updateSpace(id, dto);
  }
}