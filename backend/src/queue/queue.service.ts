import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { QueueEntity, QueueStatus } from './entities/queue.entity';
import { CreateQueueDto } from './dto/create-queue.dto';
import { ServicesService } from '../services/services.service';
import { QueueGateway } from './queue.gateway';

// 1. IMPORT PROMETHEUS CLIENT
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter } from 'prom-client';

@Injectable()
export class QueueService {
  constructor(
    @InjectRepository(QueueEntity)
    private queueRepository: Repository<QueueEntity>,
    
    // Service untuk cek Poli
    private servicesService: ServicesService,

    // Inject Gateway agar bisa kirim sinyal ke WebSocket
    private queueGateway: QueueGateway, 

    // 2. INJECT METRIC PROMETHEUS DISINI
    @InjectMetric('total_pasien_hari_ini') public counterPasien: Counter<string>
  ) {}

  // --- LOGIC DAFTAR ANTRIAN ---
  async create(createQueueDto: CreateQueueDto) {
    const { serviceId, clientName } = createQueueDto;

    // 1. Cek apakah Poli (Service) ada?
    const service = await this.servicesService.findOne(serviceId);
    if (!service) {
      throw new NotFoundException(`Service dengan ID ${serviceId} tidak ditemukan`);
    }

    // 2. Hitung jumlah antrian HARI INI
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

    // 3. Generate Nomor Antrian (Format: P-001)
    const prefix = service.name.charAt(0).toUpperCase(); 
    const nextNumber = count + 1;
    const formattedNumber = `${prefix}-${String(nextNumber).padStart(3, '0')}`;

    // 4. Simpan ke Database
    const newQueue = this.queueRepository.create({
      queueNumber: formattedNumber,
      clientName: clientName,
      service: service, // Simpan relasi full object
      serviceId: serviceId,
      timeRegistered: new Date(),
    });

    const savedQueue = await this.queueRepository.save(newQueue);

    // 5. UPDATE PROMETHEUS (GRAFANA)
    this.counterPasien.inc(); // <--- TAMBAH 1 KE COUNTER

    // 6. Kirim sinyal ada pendaftar baru (biar admin list auto-refresh)
    this.queueGateway.sendQueueUpdate(savedQueue);

    return savedQueue;
  }

  // --- AMBIL SEMUA ANTRIAN ---
  async findAll() {
    return await this.queueRepository.find({
      relations: ['service'], 
      order: { timeRegistered: 'DESC' }
    });
  }

  // === UPDATE STATUS & TRIGGER WEBSOCKET ===
  async updateStatus(id: number, status: QueueStatus) {
    // Kita load relasi 'service' agar nanti di layar TV muncul nama polinya
    const queue = await this.queueRepository.findOne({ 
      where: { id },
      relations: ['service'] 
    });
    
    if (!queue) {
      throw new NotFoundException(`Antrian dengan ID ${id} tidak ditemukan`);
    }

    // Update Status
    queue.status = status;

    // Logic waktu otomatis
    if (status === QueueStatus.CALLING) {
      queue.timeCalled = new Date(); 
    } else if (status === QueueStatus.COMPLETED) {
      queue.timeCompleted = new Date(); 
    }

    // Simpan ke DB
    const savedQueue = await this.queueRepository.save(queue);

    // 3. PEMICU WEBSOCKET (TERIAK KE FRONTEND)
    // Kirim data antrian yang baru saja diupdate ke semua client yang connect
    this.queueGateway.sendQueueUpdate(savedQueue);

    return savedQueue;
  }
}