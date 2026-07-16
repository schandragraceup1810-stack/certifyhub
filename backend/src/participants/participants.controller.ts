import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UserRole } from '../users/user.entity';
import { AddParticipantsDto } from './dto/add-participants.dto';
import { ParticipantsService } from './participants.service';

@Controller('events/:eventId/participants')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class ParticipantsController {
  constructor(private participants: ParticipantsService) {}

  @Post()
  addMany(@Param('eventId', ParseIntPipe) eventId: number, @Body() dto: AddParticipantsDto) {
    return this.participants.addMany(eventId, dto);
  }

  @Get()
  findByEvent(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.participants.findByEvent(eventId);
  }
}
