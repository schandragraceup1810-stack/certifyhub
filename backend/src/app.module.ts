import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { CertificatesModule } from './certificates/certificates.module';
import { CronModule } from './cron/cron.module';
import { Event } from './events/event.entity';
import { EventsModule } from './events/events.module';
import { JobsModule } from './jobs/jobs.module';
import { Participant } from './participants/participant.entity';
import { ParticipantsModule } from './participants/participants.module';
import { User } from './users/user.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'better-sqlite3',
        database: config.get<string>('DATABASE_PATH', 'certifyhub.sqlite'),
        entities: [User, Event, Participant],
        synchronize: true, // fine for a demo project; use migrations in production
      }),
    }),
    AuthModule,
    EventsModule,
    ParticipantsModule,
    CertificatesModule,
    JobsModule,
    CronModule,
  ],
})
export class AppModule {}
