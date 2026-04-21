import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('doctors')
export class MedDoctor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'full_name', type: 'text' })
  fullName: string;

  @Column({ name: 'department_id', type: 'integer' })
  departmentId: number;

  @Column({ type: 'text', nullable: true })
  title: string | null;

  @Column({ type: 'text', nullable: true })
  specialty: string | null;

  @Column({ type: 'text', nullable: true })
  bio: string | null;

  @Column({ name: 'photo_url', type: 'text', nullable: true })
  photoUrl: string | null;

  @Column({ type: 'text', unique: true })
  email: string;

  @Column({ type: 'text', nullable: true })
  phone: string | null;

  /** SQLite: 0/1 */
  @Column({ name: 'is_active', type: 'integer', default: 1 })
  isActive: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
