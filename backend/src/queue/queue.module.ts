import { Module } from '@nestjs/common';
import { QueueService } from './queue.service';
import { QueueController } from './queue.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QueueEntity } from './entities/queue.entity';
import { ServicesModule } from '../services/services.module';
import { QueueGateway } from './queue.gateway'; 

// 1. IMPORT PROMETHEUS
import { makeCounterProvider } from '@willsoto/nestjs-prometheus';

@Module({
  imports: [
    TypeOrmModule.forFeature([QueueEntity]), 
    ServicesModule 
  ],
  controllers: [QueueController],
  providers: [
    QueueService, 
    QueueGateway,
    
    // 2. DAFTARKAN METRIC PROMETHEUS DISINI
    makeCounterProvider({
      name: 'total_pasien_hari_ini', // <--- Nama ini yang nanti dipanggil di Grafana
      help: 'Menghitung total pasien yang mendaftar hari ini',
    }),
  ],
  exports: [QueueService]
})
export class QueueModule {}