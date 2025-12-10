// src/services/entities/service.entity.ts

import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
// Menggunakan 'import type' untuk menghindari Circular Dependency error saat compile
import { QueueEntity } from '../../queue/entities/queue.entity'; 

@Entity('services')
export class ServiceEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string; // Nama Poli: Umum, Gigi, Anak

  @Column({ nullable: true })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  // Relasi One-to-Many ke Antrian
  // (Satu Poli bisa punya banyak Antrian)
  @OneToMany(() => QueueEntity, (queue) => queue.service)
  queues: QueueEntity[];
}