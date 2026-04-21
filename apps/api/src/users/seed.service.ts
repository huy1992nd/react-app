import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { Permission } from '../entities/permission.entity';
import { PermissionRepository } from './repositories/permission.repository';
import { RoleRepository } from './repositories/role.repository';
import { UserRepository } from './repositories/user.repository';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly userRepo: UserRepository,
    private readonly roleRepo: RoleRepository,
    private readonly permRepo: PermissionRepository,
  ) {}

  async onModuleInit(): Promise<void> {
    const existing = await this.userRepo.count();
    if (existing > 0) {
      return;
    }

    const permDefs = [
      { key: 'dashboard:read' },
      { key: 'users:read' },
      { key: 'users:write' },
    ];
    const permissions = await this.permRepo.save(
      permDefs.map((p) => this.permRepo.create(p)),
    );
    const byKey = (k: string) =>
      permissions.find((p) => p.key === k) as Permission;

    const adminRole = this.roleRepo.create({
      name: 'admin',
      permissions: [
        byKey('dashboard:read'),
        byKey('users:read'),
        byKey('users:write'),
      ],
    });
    const viewerRole = this.roleRepo.create({
      name: 'viewer',
      permissions: [byKey('dashboard:read')],
    });
    const savedRoles = await this.roleRepo.save([adminRole, viewerRole]);
    const adminSaved = savedRoles.find((r) => r.name === 'admin');
    if (!adminSaved) {
      throw new Error('Seed: admin role missing after save');
    }

    const email =
      this.config.get<string>('SEED_ADMIN_EMAIL') ?? 'admin@example.com';
    const plain =
      this.config.get<string>('SEED_ADMIN_PASSWORD') ?? 'changeme12345';
    const passwordHash = await bcrypt.hash(plain, 10);

    const adminUser = this.userRepo.create({
      email: email.toLowerCase(),
      passwordHash,
      roles: [adminSaved],
    });
    await this.userRepo.save(adminUser);

    this.logger.warn(
      `Seeded default admin: ${email} (đổi mật khẩu / biến SEED_* trong production)`,
    );
  }
}
