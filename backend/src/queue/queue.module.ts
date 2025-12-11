import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QueueService } from './queue.service';
import { QueueController } from './queue.controller';
import { QueueEntity } from './entities/queue.entity';
import { QueueGateway } from './queue.gateway'; 
import { ServicesModule } from '../services/services.module'; // Import Module Poli

// Prometheus
import { makeCounterProvider } from '@willsoto/nestjs-prometheus';

@Module({
  imports: [
    TypeOrmModule.forFeature([QueueEntity]), 
    ServicesModule // <--- Penting agar queue.service bisa panggil services.service
  ],
  controllers: [QueueController],
  providers: [
    QueueService, 
    QueueGateway, // <--- Penting untuk Socket
    
    // Metric Prometheus
    makeCounterProvider({
      name: 'total_pasien_hari_ini', 
      help: 'Menghitung total pasien yang mendaftar hari ini',
    }),
  ],
  exports: [QueueService]
})
export class QueueModule {}