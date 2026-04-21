import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('disease_department_mapping')
export class MedDiseaseDepartmentMapping {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'disease_name', type: 'text' })
  diseaseName: string;

  @Column({ name: 'department_id', type: 'integer' })
  departmentId: number;
}
