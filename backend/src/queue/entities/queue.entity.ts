// src/queue/entities/queue.entity.ts

import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ServiceEntity } from '../../services/entities/service.entity';

export enum QueueStatus {
  WAITING = 'Waiting',
  CALLING = 'Calling',
  COMPLETED = 'Completed',
  SKIPPED = 'Skipped',
}

@Entity('queues')
export class QueueEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  queueNumber: string; // Misal: A-001, B-015

  @Column()
  clientName: string;

  // --- BAGIAN INI SANGAT PENTING ---
  @ManyToOne(() => ServiceEntity, (service) => service.queues, {
    onDelete: 'CASCADE', // TAMBAHAN: Jika Poli dihapus, antrian ikut hilang (Biar tidak error)
  })
  @JoinColumn({ name: 'serviceId' })
  service: ServiceEntity;

  @Column()
  serviceId: number; 
  // ---------------------------------

  @Column({
    type: 'enum',
    enum: QueueStatus,
    default: QueueStatus.WAITING,
  })
  status: QueueStatus;

  @CreateDateColumn()
  timeRegistered: Date;

  @Column({ nullable: true })
  timeCalled: Date;

  @Column({ nullable: true })
  timeCompleted: Date;
}