import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('doctor_working_hours')
export class MedDoctorWorkingHour {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'doctor_id', type: 'integer' })
  doctorId: number;

  @Column({ name: 'day_of_week', type: 'integer' })
  dayOfWeek: number;

  @Column({ name: 'start_time', type: 'text' })
  startTime: string;

  @Column({ name: 'end_time', type: 'text' })
  endTime: string;
}
