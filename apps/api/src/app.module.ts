import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ChatModule } from './chat/chat.module';
import { ChatConversation, ChatMessage, Permission, Role, User } from './entities';
import {
  MedDepartment,
  MedDiseaseDepartmentMapping,
  MedDoctor,
  MedDoctorWorkingHour,
} from './medassist/entities';
import { resolveMedassistSqlitePath } from './medassist/medassist-path';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'better-sqlite3',
        database: config.get<string>('DATABASE_PATH', 'database.sqlite'),
        entities: [User, Role, Permission, ChatConversation, ChatMessage],
        synchronize: config.get<string>('TYPEORM_SYNC', 'true') === 'true',
        logging: config.get<string>('TYPEORM_LOGGING', 'false') === 'true',
      }),
    }),
    TypeOrmModule.forRootAsync({
      name: 'medassist',
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const database = resolveMedassistSqlitePath(config);
        const dir = dirname(database);
        if (!existsSync(dir)) {
          mkdirSync(dir, { recursive: true });
        }
        return {
          type: 'better-sqlite3',
          database,
          entities: [
            MedDepartment,
            MedDiseaseDepartmentMapping,
            MedDoctor,
            MedDoctorWorkingHour,
          ],
          synchronize: config.get<string>('TYPEORM_SYNC', 'true') === 'true',
          logging: config.get<string>('TYPEORM_LOGGING', 'false') === 'true',
        };
      },
    }),
    UsersModule,
    AuthModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
