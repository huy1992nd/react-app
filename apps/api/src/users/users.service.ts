import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  count(): Promise<number> {
    return this.userRepo.count();
  }

  findById(id: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: { id },
      relations: { roles: { permissions: true } },
    });
  }

  findByEmailWithRoles(email: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: { email: email.toLowerCase().trim() },
      relations: { roles: { permissions: true } },
    });
  }
}
