import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from '../../entities/permission.entity';

@Injectable()
export class PermissionRepository {
  constructor(
    @InjectRepository(Permission)
    private readonly repo: Repository<Permission>,
  ) {}

  create(entity: Partial<Permission>): Permission {
    return this.repo.create(entity);
  }

  save(entities: Permission[]): Promise<Permission[]> {
    return this.repo.save(entities);
  }
}
