import { Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { UserRole } from '../users/user.entity';
import { JobsService } from './jobs.service';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.STAFF)
export class JobsController {
  constructor(private jobs: JobsService) {}

  @Post('events/:eventId/generate')
  start(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.jobs.startGenerationJob(eventId);
  }

  @Get('jobs/:jobId')
  status(@Param('jobId') jobId: string) {
    return this.jobs.getStatus(jobId);
  }
}
