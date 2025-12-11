import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ServiceEntity } from '../../services/entities/service.entity';

// === 1. INI BAGIAN PENTING YANG HILANG TADI ===
export enum QueueStatus {
  WAITING = 'Waiting',
  CALLING = 'Calling',
  COMPLETED = 'Completed',
  SKIPPED = 'Skipped',
}
// ==============================================

@Entity('queues')
export class QueueEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  queueNumber: string; // A-001

  @Column()
  clientName: string; // Nama Pasien

  // === 2. UPDATE KOLOM STATUS AGAR MENGGUNAKAN ENUM ===
  @Column({
    type: 'enum',
    enum: QueueStatus,
    default: QueueStatus.WAITING
  })
  status: QueueStatus; 
  // ====================================================

  // Relasi ke Service (Poli)
  @ManyToOne(() => ServiceEntity, (service) => service.queues, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'serviceId' })
  service: ServiceEntity;

  @Column({ nullable: true })
  serviceId: number; 

  // --- WAKTU ---
  @CreateDateColumn()
  timeRegistered: Date; 

  @Column({ nullable: true })
  timeCalled: Date; 

  @Column({ nullable: true })
  timeCompleted: Date; 
}