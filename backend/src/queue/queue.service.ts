// src/queue/queue.service.ts

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
// 1. IMPORT QUEUESTATUS DARI ENTITY
import { QueueEntity, QueueStatus } from './entities/queue.entity'; 
import { CreateQueueDto } from './dto/create-queue.dto';
import { ServicesService } from '../services/services.service';
import { QueueGateway } from './queue.gateway';

// Import Prometheus
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter } from 'prom-client';

@Injectable()
export class QueueService {
  constructor(
    @InjectRepository(QueueEntity)
    private queueRepository: Repository<QueueEntity>,
    
    private servicesService: ServicesService,
    private queueGateway: QueueGateway, 

    @InjectMetric('total_pasien_hari_ini') public counterPasien: Counter<string>
  ) {}

  // --- LOGIC DAFTAR ANTRIAN ---
  async create(createQueueDto: CreateQueueDto) {
    const { serviceId, clientName } = createQueueDto;

    const service = await this.servicesService.findOne(serviceId);
    if (!service) {
      throw new NotFoundException(`Service dengan ID ${serviceId} tidak ditemukan`);
    }

    // Hitung antrian hari ini
    const today = new Date();
    today.setHours(0, 0, 0, 0); 
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1); 

    const count = await this.queueRepository.count({
      where: {
        serviceId: serviceId,
        timeRegistered: Between(today, tomorrow),
      },
    });

    // Generate Nomor (P-001)
    const prefix = service.name.charAt(0).toUpperCase(); 
    const nextNumber = count + 1;
    const formattedNumber = `${prefix}-${String(nextNumber).padStart(3, '0')}`;

    // --- PERBAIKAN DI SINI ---
    const newQueue = this.queueRepository.create({
      queueNumber: formattedNumber,
      clientName: clientName,
      service: service,
      serviceId: serviceId,
      // GANTI STRING 'Waiting' MENJADI ENUM
      status: QueueStatus.WAITING, 
      timeRegistered: new Date(),
    });

    const savedQueue = await this.queueRepository.save(newQueue);

    this.counterPasien.inc(); 
    this.queueGateway.server.emit('queueUpdate', savedQueue);

    return savedQueue;
  }

  // --- AMBIL SEMUA ---
  async findAll() {
    return await this.queueRepository.find({
      relations: ['service'], 
      order: { timeRegistered: 'ASC' }
    });
  }

  // --- UPDATE STATUS ---
  async update(id: number, status: string) { 
    const queue = await this.queueRepository.findOne({ 
      where: { id },
      relations: ['service'] 
    });
    
    if (!queue) {
      throw new NotFoundException(`Antrian dengan ID ${id} tidak ditemukan`);
    }

    // Validasi apakah status yang dikirim valid
    if (!Object.values(QueueStatus).includes(status as QueueStatus)) {
       throw new NotFoundException(`Status ${status} tidak valid.`);
    }

    // Update Status (Cast string ke Enum)
    queue.status = status as QueueStatus;

    // Logic waktu otomatis
    if (queue.status === QueueStatus.CALLING) {
      queue.timeCalled = new Date(); 
    } else if (queue.status === QueueStatus.COMPLETED) {
      queue.timeCompleted = new Date(); 
    }

    const savedQueue = await this.queueRepository.save(queue);

    // WebSocket Trigger
    this.queueGateway.server.emit('queueUpdate', savedQueue);

    return savedQueue;
  }

  async removeAll() {
    const result = await this.queueRepository.clear();
    this.queueGateway.server.emit('queueReset', true);
    return result;
  }
}