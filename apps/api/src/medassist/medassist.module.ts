import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  MedDepartment,
  MedDiseaseDepartmentMapping,
  MedDoctor,
  MedDoctorWorkingHour,
} from './entities';
import { MedAssistSessionStateService } from './medassist-session-state.service';
import { MedassistSeedService } from './medassist-seed.service';
import { MedassistOpenAiService } from './medassist-openai.service';
import { MedassistTurnService } from './medassist-turn.service';
import { MedassistUcService } from './medassist-uc.service';
import { MedassistClinicalRepository } from './repositories/medassist-clinical.repository';
import { SessionLanguageService } from './session-language.service';
import { SessionStoreService } from './session-store.service';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [
        MedDepartment,
        MedDiseaseDepartmentMapping,
        MedDoctor,
        MedDoctorWorkingHour,
      ],
      'medassist',
    ),
  ],
  providers: [
    MedassistSeedService,
    SessionStoreService,
    MedAssistSessionStateService,
    SessionLanguageService,
    MedassistClinicalRepository,
    MedassistOpenAiService,
    MedassistUcService,
    MedassistTurnService,
  ],
  exports: [
    SessionStoreService,
    MedAssistSessionStateService,
    SessionLanguageService,
    MedassistClinicalRepository,
    MedassistOpenAiService,
    MedassistUcService,
    MedassistTurnService,
  ],
})
export class MedassistModule {}
