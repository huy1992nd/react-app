import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../entities/role.entity';

@Injectable()
export class RoleRepository {
  constructor(
    @InjectRepository(Role)
    private readonly repo: Repository<Role>,
  ) {}

  create(entity: Partial<Role>): Role {
    return this.repo.create(entity);
  }

  save(entities: Role[]): Promise<Role[]> {
    return this.repo.save(entities);
  }
}
