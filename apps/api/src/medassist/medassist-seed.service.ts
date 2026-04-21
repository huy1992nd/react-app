import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedDepartment } from './entities/med-department.entity';
import { MedDiseaseDepartmentMapping } from './entities/med-disease-department-mapping.entity';
import { MedDoctor } from './entities/med-doctor.entity';
import { MedDoctorWorkingHour } from './entities/med-doctor-working-hour.entity';

/** Sample catalog — khớp workshop `dummy/seed.py` (UC-04). */
@Injectable()
export class MedassistSeedService implements OnModuleInit {
  private readonly logger = new Logger(MedassistSeedService.name);

  constructor(
    @InjectRepository(MedDepartment, 'medassist')
    private readonly deptRepo: Repository<MedDepartment>,
    @InjectRepository(MedDiseaseDepartmentMapping, 'medassist')
    private readonly mappingRepo: Repository<MedDiseaseDepartmentMapping>,
    @InjectRepository(MedDoctor, 'medassist')
    private readonly doctorRepo: Repository<MedDoctor>,
    @InjectRepository(MedDoctorWorkingHour, 'medassist')
    private readonly hoursRepo: Repository<MedDoctorWorkingHour>,
  ) {}

  async onModuleInit(): Promise<void> {
    const n = await this.deptRepo.count();
    if (n > 0) {
      return;
    }
    await this.seedCatalog();
    this.logger.log('Đã seed catalog MedAssist (departments, mapping, doctors).');
  }

  private async seedCatalog(): Promise<void> {
    const departments: Partial<MedDepartment>[] = [
      {
        id: 1,
        name: 'Department of Cardiology',
        description:
          'Diagnosis and treatment of cardiovascular conditions and hypertension.',
        specialty: 'Cardiology',
      },
      {
        id: 2,
        name: 'Department of Gastroenterology',
        description: 'Digestive tract, liver, and pancreas disorders.',
        specialty: 'Gastroenterology',
      },
      {
        id: 3,
        name: 'Department of Pulmonology',
        description: 'Lung and airway conditions, asthma, COPD.',
        specialty: 'Pulmonology',
      },
      {
        id: 4,
        name: 'Department of General Internal Medicine',
        description: 'General medical assessment and chronic disease follow-up.',
        specialty: 'Internal medicine',
      },
      {
        id: 5,
        name: 'Department of ENT',
        description: 'Sore throat, sinusitis, vertigo.',
        specialty: 'ENT',
      },
    ];
    await this.deptRepo.save(departments);

    const mappings: Partial<MedDiseaseDepartmentMapping>[] = [
      { diseaseName: 'Hypertension', departmentId: 1 },
      { diseaseName: 'Angina pectoris', departmentId: 1 },
      { diseaseName: 'Cardiac arrhythmia', departmentId: 1 },
      { diseaseName: 'Gastroesophageal reflux disease', departmentId: 2 },
      { diseaseName: 'Peptic ulcer', departmentId: 2 },
      { diseaseName: 'Irritable bowel syndrome', departmentId: 2 },
      { diseaseName: 'Bronchitis', departmentId: 3 },
      { diseaseName: 'Asthma', departmentId: 3 },
      { diseaseName: 'Pneumonia', departmentId: 3 },
      { diseaseName: 'Influenza', departmentId: 4 },
      { diseaseName: 'Acute pharyngitis', departmentId: 5 },
      { diseaseName: 'Sinusitis', departmentId: 5 },
    ];
    await this.mappingRepo.save(mappings);

    const doctors: Partial<MedDoctor>[] = [
      {
        id: 1,
        fullName: 'James Miller',
        departmentId: 1,
        title: 'MD, FACC',
        specialty: 'Interventional cardiology',
        bio: '15 years of experience in clinical cardiology.',
        photoUrl: null,
        email: 'james.miller@hospital.demo',
        phone: '0901000001',
        isActive: 1,
      },
      {
        id: 2,
        fullName: 'Sarah Chen',
        departmentId: 1,
        title: 'MD',
        specialty: 'Hypertension',
        bio: null,
        photoUrl: null,
        email: 'sarah.chen@hospital.demo',
        phone: '0901000002',
        isActive: 1,
      },
      {
        id: 3,
        fullName: 'David Park',
        departmentId: 2,
        title: 'MD, PhD',
        specialty: 'Gastroenterology',
        bio: 'Focus on digestive endoscopy.',
        photoUrl: null,
        email: 'david.park@hospital.demo',
        phone: '0901000003',
        isActive: 1,
      },
      {
        id: 4,
        fullName: 'Emily Roberts',
        departmentId: 2,
        title: 'MD',
        specialty: 'Hepatology',
        bio: null,
        photoUrl: null,
        email: 'emily.roberts@hospital.demo',
        phone: '0901000004',
        isActive: 1,
      },
      {
        id: 5,
        fullName: 'Michael Brown',
        departmentId: 3,
        title: 'MD, PhD',
        specialty: 'Pulmonology',
        bio: null,
        photoUrl: null,
        email: 'michael.brown@hospital.demo',
        phone: '0901000005',
        isActive: 1,
      },
      {
        id: 6,
        fullName: 'Lisa Wang',
        departmentId: 3,
        title: 'MD',
        specialty: 'Asthma, COPD',
        bio: null,
        photoUrl: null,
        email: 'lisa.wang@hospital.demo',
        phone: '0901000006',
        isActive: 1,
      },
      {
        id: 7,
        fullName: 'Anna Thompson',
        departmentId: 4,
        title: 'MD',
        specialty: 'General internal medicine',
        bio: null,
        photoUrl: null,
        email: 'anna.thompson@hospital.demo',
        phone: '0901000007',
        isActive: 1,
      },
      {
        id: 8,
        fullName: 'Robert Lee',
        departmentId: 5,
        title: 'MD',
        specialty: 'Otolaryngology',
        bio: null,
        photoUrl: null,
        email: 'robert.lee@hospital.demo',
        phone: '0901000008',
        isActive: 1,
      },
    ];
    await this.doctorRepo.save(doctors);

    const hours: Partial<MedDoctorWorkingHour>[] = [];
    for (let docId = 1; docId <= 8; docId++) {
      for (let dow = 0; dow < 5; dow++) {
        hours.push({
          doctorId: docId,
          dayOfWeek: dow,
          startTime: '08:00',
          endTime: '17:00',
        });
      }
    }
    await this.hoursRepo.save(hours);
  }
}
