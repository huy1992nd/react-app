import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { Repository } from 'typeorm';
import { MedDepartment } from '../entities/med-department.entity';
import { MedDiseaseDepartmentMapping } from '../entities/med-disease-department-mapping.entity';
import { MedDoctor } from '../entities/med-doctor.entity';
import { resolveMedassistSqlitePath } from '../medassist-path';

export interface DepartmentPublic {
  id: number;
  name: string;
  description: string | null;
  specialty: string | null;
}

export interface DoctorPublic {
  id: number;
  full_name: string;
  department_id: number;
  title: string | null;
  specialty: string | null;
  bio: string | null;
  photo_url: string | null;
  email: string;
  phone: string | null;
  is_active: boolean;
}

export interface RecommendationDepartmentBlock {
  department: DepartmentPublic;
  doctors: DoctorPublic[];
  matched_diseases: string[];
}

@Injectable()
export class MedassistClinicalRepository {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(MedDepartment, 'medassist')
    private readonly deptRepo: Repository<MedDepartment>,
    @InjectRepository(MedDiseaseDepartmentMapping, 'medassist')
    private readonly mappingRepo: Repository<MedDiseaseDepartmentMapping>,
    @InjectRepository(MedDoctor, 'medassist')
    private readonly doctorRepo: Repository<MedDoctor>,
  ) {}

  databaseFileExists(): boolean {
    return existsSync(resolveMedassistSqlitePath(this.config));
  }

  async recommendDepartmentsAndDoctors(
    diseaseNames: string[],
  ): Promise<[RecommendationDepartmentBlock[], string[]]> {
    if (!diseaseNames.length || !this.databaseFileExists()) {
      return [[], []];
    }

    const deptIds = new Set<number>();
    const matchedByDept = new Map<number, Set<string>>();
    const unmatched: string[] = [];

    for (const raw of diseaseNames) {
      const name = raw.trim();
      if (!name) {
        continue;
      }
      const rows = await this.mappingRepo
        .createQueryBuilder('m')
        .where('LOWER(TRIM(m.diseaseName)) = LOWER(TRIM(:name))', { name })
        .getMany();

      if (!rows.length) {
        unmatched.push(name);
        continue;
      }
      for (const r of rows) {
        const did = r.departmentId;
        deptIds.add(did);
        if (!matchedByDept.has(did)) {
          matchedByDept.set(did, new Set());
        }
        matchedByDept.get(did)!.add(String(r.diseaseName));
      }
    }

    const blocks: RecommendationDepartmentBlock[] = [];
    for (const did of [...deptIds].sort((a, b) => a - b)) {
      const drow = await this.deptRepo.findOne({ where: { id: did } });
      if (!drow) {
        continue;
      }
      const department: DepartmentPublic = {
        id: drow.id,
        name: drow.name,
        description: drow.description,
        specialty: drow.specialty,
      };
      const docRows = await this.doctorRepo.find({
        where: { departmentId: did, isActive: 1 },
        order: { id: 'ASC' },
      });
      const doctors: DoctorPublic[] = docRows.map((r) => ({
        id: r.id,
        full_name: r.fullName,
        department_id: r.departmentId,
        title: r.title,
        specialty: r.specialty,
        bio: r.bio,
        photo_url: r.photoUrl,
        email: r.email,
        phone: r.phone,
        is_active: Boolean(r.isActive),
      }));
      const matched = [
        ...(matchedByDept.get(did) ?? new Set<string>()),
      ].sort();
      blocks.push({ department, doctors, matched_diseases: matched });
    }

    return [blocks, unmatched];
  }
}
