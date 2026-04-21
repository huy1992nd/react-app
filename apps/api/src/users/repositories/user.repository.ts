import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities/user.entity';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  count(): Promise<number> {
    return this.repo.count();
  }

  findById(id: string): Promise<User | null> {
    return this.repo.findOne({
      where: { id },
      relations: { roles: { permissions: true } },
    });
  }

  findByEmailWithRoles(email: string): Promise<User | null> {
    return this.repo.findOne({
      where: { email: email.toLowerCase().trim() },
      relations: { roles: { permissions: true } },
    });
  }

  create(entity: Partial<User>): User {
    return this.repo.create(entity);
  }

  save(entity: User): Promise<User> {
    return this.repo.save(entity);
  }
}
