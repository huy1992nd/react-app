import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Role } from './role.entity';

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Ví dụ: dashboard:read, users:write */
  @Column({ unique: true })
  key: string;

  @ManyToMany(() => Role, (role) => role.permissions)
  roles: Role[];
}
